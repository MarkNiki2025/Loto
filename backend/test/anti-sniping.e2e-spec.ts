import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { Queue } from 'bullmq';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuctionSchedulerService } from '../src/api/auction-scheduler/auction-scheduler.service.js';
import { AuctionJob, AuctionJobOutcome } from '../src/api/auction-scheduler/constants/auction-queue.constants.js';
import type { AuctionJobData, AuctionJobName } from '../src/api/auction-scheduler/types/types.js';
import { BidsService } from '../src/api/bids/bids.service.js';
import {
  ANTI_SNIPING_EXTENSION_MS,
  ANTI_SNIPING_MAX_EXTENSIONS,
} from '../src/api/bids/constants/bid.constants.js';
import { LotsService } from '../src/api/lots/lots.service.js';
import { NotificationsService } from '../src/api/notifications/notifications.service.js';
import { RealtimeService } from '../src/api/realtime/realtime.service.js';
import { WalletService } from '../src/api/wallet/wallet.service.js';
import { LotEventType } from '../src/common/constants/lot-events.js';
import { LotStatus, UserRole } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

const STARTING_BALANCE = 100_000;
const START_PRICE = 1_000;
const MIN_STEP = 100;
const SECOND_MS = 1_000;
const HOUR_MS = 60 * 60 * SECOND_MS;

interface QueuedJob {
  name: AuctionJobName;
  data: AuctionJobData;
  jobId?: string;
}

let container: StartedPostgreSqlContainer;
let prisma: PrismaService;
let bids: BidsService;
let scheduler: AuctionSchedulerService;
const queuedJobs: QueuedJob[] = [];

const createUser = async (role: UserRole = UserRole.BIDDER): Promise<string> => {
  const suffix = randomUUID().slice(0, 8);
  const user = await prisma.user.create({
    data: {
      email: `${suffix}@test.dev`,
      username: `user_${suffix}`,
      passwordHash: 'not-used',
      role,
      wallet: { create: { balance: STARTING_BALANCE } },
    },
    select: { id: true },
  });
  return user.id;
};

const createLiveLot = async (endsAt: Date, extensionCount = 0): Promise<number> => {
  const sellerId = await createUser(UserRole.SELLER);
  const lot = await prisma.lot.create({
    data: {
      sellerId,
      title: 'Anti-sniping lot',
      status: LotStatus.LIVE,
      startPrice: START_PRICE,
      minStep: MIN_STEP,
      currentPrice: START_PRICE,
      startsAt: new Date(Date.now() - HOUR_MS),
      endsAt,
      extensionCount,
    },
    select: { id: true },
  });
  return lot.id;
};

const getLot = (lotId: number) =>
  prisma.lot.findUniqueOrThrow({ where: { id: lotId }, select: { endsAt: true, extensionCount: true } });

const closeJobsFor = (lotId: number) =>
  queuedJobs.filter((job) => job.name === AuctionJob.CLOSE_LOT && 'lotId' in job.data && job.data.lotId === lotId);

beforeAll(async () => {
  container = await new PostgreSqlContainer('postgres:17-alpine').start();
  process.env.DATABASE_URL = container.getConnectionUri();

  execSync('npx prisma migrate deploy', { env: process.env, stdio: 'ignore' });

  prisma = new PrismaService();
  await prisma.$connect();
  const wallets = new WalletService(prisma);

  const queueStub = {
    add: async (name: AuctionJobName, data: AuctionJobData, opts?: { jobId?: string }) => {
      queuedJobs.push({ name, data, jobId: opts?.jobId });
    },
  } as unknown as Queue<AuctionJobData, void, AuctionJobName>;

  const realtime = new RealtimeService(prisma);
  const notifications = new NotificationsService(prisma, realtime, {
    add: async () => undefined,
  });
  scheduler = new AuctionSchedulerService(queueStub, prisma, new LotsService(prisma, realtime), wallets, realtime, notifications);
  bids = new BidsService(prisma, wallets, scheduler, realtime, notifications);
});

beforeEach(() => {
  queuedJobs.length = 0;
});

afterAll(async () => {
  await prisma?.$disconnect();
  await container?.stop();
});

describe('anti-sniping', () => {
  it('does not extend the auction when the bid is placed early', async () => {
    const endsAt = new Date(Date.now() + HOUR_MS);
    const lotId = await createLiveLot(endsAt);
    const bidderId = await createUser();

    const result = await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    expect(result.extendedEndsAt).toBeNull();
    expect(await getLot(lotId)).toEqual({ endsAt, extensionCount: 0 });
    expect(closeJobsFor(lotId)).toHaveLength(0);
  });

  it('extends the end time by the extension window and reschedules closing', async () => {
    const endsAt = new Date(Date.now() + 30 * SECOND_MS);
    const lotId = await createLiveLot(endsAt);
    const bidderId = await createUser();

    const result = await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());
    const expectedEndsAt = new Date(endsAt.getTime() + ANTI_SNIPING_EXTENSION_MS);

    expect(result.extendedEndsAt).toEqual(expectedEndsAt);
    expect(result.lot.endsAt).toEqual(expectedEndsAt);
    expect(await getLot(lotId)).toEqual({ endsAt: expectedEndsAt, extensionCount: 1 });

    const [job] = closeJobsFor(lotId);
    expect(job?.jobId).toBe(`${AuctionJob.CLOSE_LOT}-${lotId}-${expectedEndsAt.getTime()}`);

    const events = await prisma.lotEvent.count({ where: { lotId, type: LotEventType.LOT_EXTENDED } });
    expect(events).toBe(1);
  });

  it('stops extending after the maximum number of extensions', async () => {
    const endsAt = new Date(Date.now() + 30 * SECOND_MS);
    const lotId = await createLiveLot(endsAt, ANTI_SNIPING_MAX_EXTENSIONS);
    const bidderId = await createUser();

    const result = await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    expect(result.extendedEndsAt).toBeNull();
    expect(await getLot(lotId)).toEqual({ endsAt, extensionCount: ANTI_SNIPING_MAX_EXTENSIONS });
    expect(closeJobsFor(lotId)).toHaveLength(0);
  });

  it('counts every last-minute bid as a separate extension up to the limit', async () => {
    const lotId = await createLiveLot(new Date(Date.now() + 30 * SECOND_MS));
    const bidders = await Promise.all(
      Array.from({ length: ANTI_SNIPING_MAX_EXTENSIONS + 2 }, () => createUser()),
    );

    for (const [index, bidderId] of bidders.entries()) {
      await prisma.lot.update({ where: { id: lotId }, data: { endsAt: new Date(Date.now() + 30 * SECOND_MS) } });
      await bids.placeBid(bidderId, lotId, START_PRICE + index * MIN_STEP, randomUUID());
    }

    expect((await getLot(lotId)).extensionCount).toBe(ANTI_SNIPING_MAX_EXTENSIONS);
    expect(closeJobsFor(lotId)).toHaveLength(ANTI_SNIPING_MAX_EXTENSIONS);
  });

  it('keeps the lot open when the old closing job fires before the extended end', async () => {
    const lotId = await createLiveLot(new Date(Date.now() + 30 * SECOND_MS));
    const bidderId = await createUser();

    await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    expect(await scheduler.closeLot(lotId)).toBe(AuctionJobOutcome.SKIPPED);
    expect((await prisma.lot.findUniqueOrThrow({ where: { id: lotId } })).status).toBe(LotStatus.LIVE);
  });
});

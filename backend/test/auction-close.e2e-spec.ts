import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { Queue } from 'bullmq';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AuctionSchedulerService } from '../src/api/auction-scheduler/auction-scheduler.service.js';
import { AuctionJobOutcome } from '../src/api/auction-scheduler/constants/auction-queue.constants.js';
import type { AuctionJobData, AuctionJobName } from '../src/api/auction-scheduler/types/types.js';
import { BidsService } from '../src/api/bids/bids.service.js';
import { LotsService } from '../src/api/lots/lots.service.js';
import { NotificationsService } from '../src/api/notifications/notifications.service.js';
import { RealtimeService } from '../src/api/realtime/realtime.service.js';
import { WalletService } from '../src/api/wallet/wallet.service.js';
import { LotEventType } from '../src/common/constants/lot-events.js';
import { LotStatus, UserRole, WalletTransactionType } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

const STARTING_BALANCE = 100_000;
const START_PRICE = 1_000;
const MIN_STEP = 100;
const HOUR_MS = 60 * 60 * 1000;

let container: StartedPostgreSqlContainer;
let prisma: PrismaService;
let wallets: WalletService;
let bids: BidsService;
let scheduler: AuctionSchedulerService;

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

const createLot = async (sellerId: string, status: LotStatus, startsAt: Date, endsAt: Date): Promise<number> => {
  const lot = await prisma.lot.create({
    data: {
      sellerId,
      title: 'Closing test lot',
      status,
      startPrice: START_PRICE,
      minStep: MIN_STEP,
      currentPrice: START_PRICE,
      startsAt,
      endsAt,
    },
    select: { id: true },
  });
  return lot.id;
};

const getWallet = (userId: string) =>
  prisma.wallet.findUniqueOrThrow({ where: { userId }, select: { balance: true, frozen: true } });

beforeAll(async () => {
  container = await new PostgreSqlContainer('postgres:17-alpine').start();
  process.env.DATABASE_URL = container.getConnectionUri();

  execSync('npx prisma migrate deploy', { env: process.env, stdio: 'ignore' });

  prisma = new PrismaService();
  await prisma.$connect();
  wallets = new WalletService(prisma);
  const queueStub = { add: async () => undefined } as unknown as Queue<AuctionJobData, void, AuctionJobName>;
  const realtime = new RealtimeService(prisma);
  const notifications = new NotificationsService(prisma, realtime, {
    add: async () => undefined,
  });
  scheduler = new AuctionSchedulerService(queueStub, prisma, new LotsService(prisma, realtime), wallets, realtime, notifications);
  bids = new BidsService(prisma, wallets, scheduler, realtime, notifications);
});

afterAll(async () => {
  await prisma?.$disconnect();
  await container?.stop();
});

describe('automatic lot start', () => {
  it('moves a scheduled lot to LIVE once its start time has come', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const lotId = await createLot(sellerId, LotStatus.SCHEDULED, new Date(Date.now() - 1_000), new Date(Date.now() + HOUR_MS));

    expect(await scheduler.startLot(lotId)).toBe(AuctionJobOutcome.STARTED);
    expect((await prisma.lot.findUniqueOrThrow({ where: { id: lotId } })).status).toBe(LotStatus.LIVE);
    expect(await scheduler.startLot(lotId)).toBe(AuctionJobOutcome.SKIPPED);
  });

  it('does not start a lot before its start time', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const lotId = await createLot(sellerId, LotStatus.SCHEDULED, new Date(Date.now() + HOUR_MS), new Date(Date.now() + 2 * HOUR_MS));

    expect(await scheduler.startLot(lotId)).toBe(AuctionJobOutcome.SKIPPED);
    expect((await prisma.lot.findUniqueOrThrow({ where: { id: lotId } })).status).toBe(LotStatus.SCHEDULED);
  });
});

describe('automatic lot close', () => {
  it('sells the lot to the highest bidder and settles funds exactly once', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const [loser, winner] = await Promise.all([createUser(), createUser()]);
    const lotId = await createLot(sellerId, LotStatus.LIVE, new Date(Date.now() - HOUR_MS), new Date(Date.now() + HOUR_MS));

    await bids.placeBid(loser, lotId, START_PRICE, randomUUID());
    await bids.placeBid(winner, lotId, START_PRICE + MIN_STEP, randomUUID());

    expect(await scheduler.closeLot(lotId)).toBe(AuctionJobOutcome.SKIPPED);

    await prisma.lot.update({ where: { id: lotId }, data: { endsAt: new Date(Date.now() - 1_000) } });

    const outcomes = await Promise.all([scheduler.closeLot(lotId), scheduler.closeLot(lotId)]);
    expect(outcomes.filter((outcome) => outcome === AuctionJobOutcome.SOLD)).toHaveLength(1);
    expect(outcomes.filter((outcome) => outcome === AuctionJobOutcome.SKIPPED)).toHaveLength(1);

    const finalPrice = START_PRICE + MIN_STEP;
    const lot = await prisma.lot.findUniqueOrThrow({ where: { id: lotId } });

    expect(lot.status).toBe(LotStatus.SOLD);
    expect(lot.winnerId).toBe(winner);
    expect(await getWallet(winner)).toEqual({ balance: STARTING_BALANCE - finalPrice, frozen: 0 });
    expect(await getWallet(loser)).toEqual({ balance: STARTING_BALANCE, frozen: 0 });
    expect(await getWallet(sellerId)).toEqual({ balance: STARTING_BALANCE + finalPrice, frozen: 0 });

    const charges = await prisma.walletTransaction.count({ where: { lotId, type: WalletTransactionType.CHARGE } });
    const payouts = await prisma.walletTransaction.count({ where: { lotId, type: WalletTransactionType.PAYOUT } });
    expect(charges).toBe(1);
    expect(payouts).toBe(1);

    const closedEvents = await prisma.lotEvent.count({ where: { lotId, type: LotEventType.LOT_CLOSED } });
    expect(closedEvents).toBe(1);
  });

  it('marks a lot without bids as UNSOLD and moves no money', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const endsAt = new Date(Date.now() - 1_000);
    const lotId = await createLot(sellerId, LotStatus.LIVE, new Date(Date.now() - HOUR_MS), endsAt);

    expect(await scheduler.closeLot(lotId)).toBe(AuctionJobOutcome.UNSOLD);

    const lot = await prisma.lot.findUniqueOrThrow({ where: { id: lotId } });
    expect(lot.status).toBe(LotStatus.UNSOLD);
    expect(lot.winnerId).toBeNull();
    expect(await getWallet(sellerId)).toEqual({ balance: STARTING_BALANCE, frozen: 0 });
  });

  it('skips a cancelled lot', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const lotId = await createLot(sellerId, LotStatus.CANCELLED, new Date(Date.now() - HOUR_MS), new Date(Date.now() - 1_000));

    expect(await scheduler.closeLot(lotId)).toBe(AuctionJobOutcome.SKIPPED);
    expect((await prisma.lot.findUniqueOrThrow({ where: { id: lotId } })).status).toBe(LotStatus.CANCELLED);
  });
});

describe('recovery of overdue lots', () => {
  it('starts and closes lots whose jobs were lost', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const lostStart = await createLot(sellerId, LotStatus.SCHEDULED, new Date(Date.now() - 2_000), new Date(Date.now() + HOUR_MS));
    const lostClose = await createLot(sellerId, LotStatus.LIVE, new Date(Date.now() - HOUR_MS), new Date(Date.now() - 2_000));
    const notDueYet = await createLot(sellerId, LotStatus.SCHEDULED, new Date(Date.now() + HOUR_MS), new Date(Date.now() + 2 * HOUR_MS));

    const result = await scheduler.recoverOverdueLots();

    expect(result.started).toBeGreaterThanOrEqual(1);
    expect(result.closed).toBeGreaterThanOrEqual(1);
    expect(result.failed).toBe(0);

    const statuses = await prisma.lot.findMany({
      where: { id: { in: [lostStart, lostClose, notDueYet] } },
      select: { id: true, status: true },
    });
    const statusOf = (id: number) => statuses.find((lot) => lot.id === id)?.status;

    expect(statusOf(lostStart)).toBe(LotStatus.LIVE);
    expect(statusOf(lostClose)).toBe(LotStatus.UNSOLD);
    expect(statusOf(notDueYet)).toBe(LotStatus.SCHEDULED);

    expect(await scheduler.recoverOverdueLots()).toMatchObject({ closed: 0, failed: 0 });
  });
});

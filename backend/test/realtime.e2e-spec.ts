import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { Queue } from 'bullmq';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import type { Server } from 'socket.io';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AuctionSchedulerService } from '../src/api/auction-scheduler/auction-scheduler.service.js';
import type { AuctionJobData, AuctionJobName } from '../src/api/auction-scheduler/types/types.js';
import { BidsService } from '../src/api/bids/bids.service.js';
import { LotsService } from '../src/api/lots/lots.service.js';
import { NotificationsService } from '../src/api/notifications/notifications.service.js';
import { CATCH_UP_LIMIT, lotRoom, RealtimeEvent } from '../src/api/realtime/constants/realtime.constants.js';
import { RealtimeService } from '../src/api/realtime/realtime.service.js';
import type { LotEventMessage } from '../src/api/realtime/types/types.js';
import { WalletService } from '../src/api/wallet/wallet.service.js';
import { LotEventType } from '../src/common/constants/lot-events.js';
import { LotStatus, UserRole } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

const STARTING_BALANCE = 100_000;
const START_PRICE = 1_000;
const MIN_STEP = 100;
const HOUR_MS = 60 * 60 * 1000;

interface Emitted {
  room: string;
  event: string;
  message: LotEventMessage;
}

let container: StartedPostgreSqlContainer;
let prisma: PrismaService;
let realtime: RealtimeService;
let bids: BidsService;
let scheduler: AuctionSchedulerService;
const emitted: Emitted[] = [];

const fakeServer = {
  to: (room: string) => ({
    emit: (event: string, message: LotEventMessage) => {
      emitted.push({ room, event, message });
      return true;
    },
  }),
} as unknown as Server;

const lotEvents = () => emitted.filter(({ event }) => event === RealtimeEvent.LOT_EVENT);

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

const createLot = async (status: LotStatus, endsAt: Date): Promise<number> => {
  const sellerId = await createUser(UserRole.SELLER);
  const lot = await prisma.lot.create({
    data: {
      sellerId,
      title: 'Realtime lot',
      status,
      startPrice: START_PRICE,
      minStep: MIN_STEP,
      currentPrice: START_PRICE,
      startsAt: new Date(Date.now() - HOUR_MS),
      endsAt,
    },
    select: { id: true },
  });
  return lot.id;
};

beforeAll(async () => {
  container = await new PostgreSqlContainer('postgres:17-alpine').start();
  process.env.DATABASE_URL = container.getConnectionUri();

  execSync('npx prisma migrate deploy', { env: process.env, stdio: 'ignore' });

  prisma = new PrismaService();
  await prisma.$connect();
  const wallets = new WalletService(prisma);
  const queueStub = { add: async () => undefined } as unknown as Queue<AuctionJobData, void, AuctionJobName>;

  realtime = new RealtimeService(prisma);
  realtime.attach(fakeServer);
  const notifications = new NotificationsService(prisma, realtime, {
    add: async () => undefined,
  });
  scheduler = new AuctionSchedulerService(queueStub, prisma, new LotsService(prisma, realtime), wallets, realtime, notifications);
  bids = new BidsService(prisma, wallets, scheduler, realtime, notifications);
});

beforeEach(() => {
  emitted.length = 0;
});

afterAll(async () => {
  await prisma?.$disconnect();
  await container?.stop();
});

describe('realtime', () => {
  it('broadcasts a committed bid to the lot room', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + HOUR_MS));
    const bidderId = await createUser();

    await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    expect(emitted).toHaveLength(1);
    const [{ room, event, message }] = emitted;
    expect(room).toBe(lotRoom(lotId));
    expect(event).toBe(RealtimeEvent.LOT_EVENT);
    expect(message.type).toBe(LotEventType.BID_PLACED);
    expect(message.payload).toMatchObject({ amount: START_PRICE, bidCount: 1, bidderId });

    const stored = await prisma.lotEvent.findUniqueOrThrow({ where: { id: message.eventId } });
    expect(stored.lotId).toBe(lotId);
  });

  it('broadcasts the extension together with a last-minute bid', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + 30_000));
    const bidderId = await createUser();

    await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    expect(emitted.map(({ message }) => message.type)).toEqual([LotEventType.BID_PLACED, LotEventType.LOT_EXTENDED]);
    expect(emitted[0].message.eventId).toBeLessThan(emitted[1].message.eventId);
  });

  it('does not broadcast rejected bids', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + HOUR_MS));
    const bidderId = await createUser();

    await expect(bids.placeBid(bidderId, lotId, START_PRICE - 1, randomUUID())).rejects.toThrow();

    expect(emitted).toHaveLength(0);
  });

  it('does not broadcast idempotent replays twice', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + HOUR_MS));
    const bidderId = await createUser();
    const key = randomUUID();

    await bids.placeBid(bidderId, lotId, START_PRICE, key);
    await bids.placeBid(bidderId, lotId, START_PRICE, key);

    expect(emitted).toHaveLength(1);
  });

  it('broadcasts lot closing', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() - 1_000));

    await scheduler.closeLot(lotId);

    expect(emitted).toHaveLength(1);
    expect(emitted[0].message.type).toBe(LotEventType.LOT_CLOSED);
    expect(emitted[0].message.payload).toMatchObject({ status: LotStatus.UNSOLD });
  });

  it('returns only events missed after the given event id', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + HOUR_MS));
    const firstBidder = await createUser();
    const secondBidder = await createUser();

    await bids.placeBid(firstBidder, lotId, START_PRICE, randomUUID());
    const seenEventId = lotEvents()[0].message.eventId;
    await bids.placeBid(secondBidder, lotId, START_PRICE + MIN_STEP, randomUUID());
    await bids.placeBid(firstBidder, lotId, START_PRICE + 2 * MIN_STEP, randomUUID());

    const catchUp = await realtime.getCatchUp(lotId, seenEventId);

    expect(catchUp.resync).toBe(false);
    expect(catchUp.events.map((event) => event.payload)).toMatchObject([
      { amount: START_PRICE + MIN_STEP },
      { amount: START_PRICE + 2 * MIN_STEP },
    ]);
    expect(catchUp.latestEventId).toBe(lotEvents().at(-1)?.message.eventId);
  });

  it('returns the latest event id without events on the first join', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + HOUR_MS));
    const bidderId = await createUser();

    await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    const catchUp = await realtime.getCatchUp(lotId, null);

    expect(catchUp).toEqual({ events: [], latestEventId: emitted[0].message.eventId, resync: false });
  });

  it('asks the client to resync when too many events were missed', async () => {
    const lotId = await createLot(LotStatus.LIVE, new Date(Date.now() + HOUR_MS));
    await prisma.lotEvent.createMany({
      data: Array.from({ length: CATCH_UP_LIMIT + 1 }, () => ({
        lotId,
        type: LotEventType.BID_PLACED,
        payload: {},
      })),
    });

    const catchUp = await realtime.getCatchUp(lotId, 0);

    expect(catchUp.resync).toBe(true);
    expect(catchUp.events).toHaveLength(0);
  });

  it('hides lots that are not public', async () => {
    const lotId = await createLot(LotStatus.DRAFT, new Date(Date.now() + HOUR_MS));

    expect(await realtime.isLotVisible(lotId)).toBe(false);
  });
});

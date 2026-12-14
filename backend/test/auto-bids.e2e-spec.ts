import { ConflictException, ForbiddenException } from '@nestjs/common';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { Queue } from 'bullmq';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AuctionSchedulerService } from '../src/api/auction-scheduler/auction-scheduler.service.js';
import type { AuctionJobData, AuctionJobName } from '../src/api/auction-scheduler/types/types.js';
import { AutoBidsService } from '../src/api/auto-bids/auto-bids.service.js';
import { BidsService } from '../src/api/bids/bids.service.js';
import { AutoBidStopReason } from '../src/api/bids/constants/bid.constants.js';
import { LotsService } from '../src/api/lots/lots.service.js';
import { NotificationsService } from '../src/api/notifications/notifications.service.js';
import { RealtimeService } from '../src/api/realtime/realtime.service.js';
import { WalletService } from '../src/api/wallet/wallet.service.js';
import { LotEventType } from '../src/common/constants/lot-events.js';
import { LotStatus, NotificationType, UserRole } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

const STARTING_BALANCE = 100_000;
const START_PRICE = 1_000;
const MIN_STEP = 100;
const HOUR_MS = 60 * 60 * 1000;

let container: StartedPostgreSqlContainer;
let prisma: PrismaService;
let bids: BidsService;
let autoBids: AutoBidsService;

const createUser = async (role: UserRole = UserRole.BIDDER, balance = STARTING_BALANCE): Promise<string> => {
  const suffix = randomUUID().slice(0, 8);
  const user = await prisma.user.create({
    data: {
      email: `${suffix}@test.dev`,
      username: `user_${suffix}`,
      passwordHash: 'not-used',
      role,
      wallet: { create: { balance } },
    },
    select: { id: true },
  });
  return user.id;
};

const createLiveLot = async (endsAt = new Date(Date.now() + HOUR_MS)): Promise<{ lotId: number; sellerId: string }> => {
  const sellerId = await createUser(UserRole.SELLER);
  const lot = await prisma.lot.create({
    data: {
      sellerId,
      title: 'Auto-bid lot',
      status: LotStatus.LIVE,
      startPrice: START_PRICE,
      minStep: MIN_STEP,
      currentPrice: START_PRICE,
      startsAt: new Date(Date.now() - HOUR_MS),
      endsAt,
    },
    select: { id: true },
  });
  return { lotId: lot.id, sellerId };
};

const setAuto = (userId: string, lotId: number, maxAmount: number) =>
  autoBids.setAutoBid({ userId, lotId }, maxAmount);

const getLot = (lotId: number) =>
  prisma.lot.findUniqueOrThrow({
    where: { id: lotId },
    select: { currentPrice: true, bidCount: true, extensionCount: true },
  });

const getLeader = (lotId: number) =>
  prisma.bid.findFirst({ where: { lotId }, orderBy: { amount: 'desc' }, select: { bidderId: true, amount: true } });

const getFrozen = async (userId: string): Promise<number> =>
  (await prisma.wallet.findUniqueOrThrow({ where: { userId }, select: { frozen: true } })).frozen;

const isActive = async (userId: string, lotId: number): Promise<boolean> =>
  (await prisma.autoBid.findUniqueOrThrow({ where: { lotId_userId: { lotId, userId } } })).isActive;

const outbidNotices = (userId: string, lotId: number) =>
  prisma.notification.findMany({ where: { userId, lotId, type: NotificationType.OUTBID }, orderBy: { id: 'asc' } });

beforeAll(async () => {
  container = await new PostgreSqlContainer('postgres:17-alpine').start();
  process.env.DATABASE_URL = container.getConnectionUri();

  execSync('npx prisma migrate deploy', { env: process.env, stdio: 'ignore' });

  prisma = new PrismaService();
  await prisma.$connect();
  const wallets = new WalletService(prisma);
  const queueStub = { add: async () => undefined } as unknown as Queue<AuctionJobData, void, AuctionJobName>;

  const realtime = new RealtimeService(prisma);
  const notifications = new NotificationsService(prisma, realtime, {
    add: async () => undefined,
  });
  const scheduler = new AuctionSchedulerService(
    queueStub,
    prisma,
    new LotsService(prisma, realtime),
    wallets,
    realtime,
    notifications,
  );
  bids = new BidsService(prisma, wallets, scheduler, realtime, notifications);
  autoBids = new AutoBidsService(prisma, bids);
});

afterAll(async () => {
  await prisma?.$disconnect();
  await container?.stop();
});

describe('auto-bids', () => {
  it('places the start price when the first auto-bid is set', async () => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();

    const { autoBid, lot } = await setAuto(taras, lotId, 5_000);

    expect(autoBid).toMatchObject({ maxAmount: 5_000, isActive: true });
    expect(lot.currentPrice).toBe(START_PRICE);
    expect(await getLeader(lotId)).toEqual({ bidderId: taras, amount: START_PRICE });
    expect(await getFrozen(taras)).toBe(START_PRICE);
  });

  it.each([
    ['the higher auto-bid comes first', true],
    ['the lower auto-bid comes first', false],
  ])('two auto-bidders fight until one runs out (%s)', async (_label, higherFirst) => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();
    const iryna = await createUser();

    if (higherFirst) {
      await setAuto(taras, lotId, 5_000);
      await setAuto(iryna, lotId, 3_000);
    } else {
      await setAuto(iryna, lotId, 3_000);
      await setAuto(taras, lotId, 5_000);
    }

    expect(await getLeader(lotId)).toEqual({ bidderId: taras, amount: 3_000 + MIN_STEP });
    expect((await getLot(lotId)).currentPrice).toBe(3_000 + MIN_STEP);
    expect(await getFrozen(taras)).toBe(3_000 + MIN_STEP);
    expect(await getFrozen(iryna)).toBe(0);
    expect(await isActive(iryna, lotId)).toBe(false);
    expect(await isActive(taras, lotId)).toBe(true);

    const notices = await outbidNotices(iryna, lotId);
    expect(notices).toHaveLength(1);
    expect(notices[0].payload).toMatchObject({
      amount: 3_000 + MIN_STEP,
      autoBidExhausted: true,
      reason: AutoBidStopReason.OUTBID,
    });
    expect(await outbidNotices(taras, lotId)).toHaveLength(0);
  });

  it('lets the earlier auto-bid win a tie', async () => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();
    const iryna = await createUser();

    await setAuto(taras, lotId, 3_000);
    await setAuto(iryna, lotId, 3_000);

    expect(await getLeader(lotId)).toEqual({ bidderId: taras, amount: 3_000 });
    expect(await isActive(iryna, lotId)).toBe(false);
  });

  it('answers a manual bid automatically and notifies the manual bidder', async () => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();
    const ivan = await createUser();

    await setAuto(taras, lotId, 5_000);
    const result = await bids.placeBid(ivan, lotId, 2_000, randomUUID());

    expect(result.bid.amount).toBe(2_000);
    expect(result.lot.currentPrice).toBe(2_000 + MIN_STEP);
    expect(await getLeader(lotId)).toEqual({ bidderId: taras, amount: 2_000 + MIN_STEP });
    expect(await getFrozen(ivan)).toBe(0);
    expect(await getFrozen(taras)).toBe(2_000 + MIN_STEP);
    expect(await outbidNotices(ivan, lotId)).toHaveLength(1);
    expect(await outbidNotices(taras, lotId)).toHaveLength(0);

    const autoBidRows = await prisma.bid.findMany({ where: { lotId, bidderId: taras }, select: { isAuto: true } });
    expect(autoBidRows.every(({ isAuto }) => isAuto)).toBe(true);
  });

  it('stops the auto-bid when a manual bid goes above its maximum', async () => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();
    const ivan = await createUser();

    await setAuto(taras, lotId, 3_000);
    await bids.placeBid(ivan, lotId, 4_000, randomUUID());

    expect(await getLeader(lotId)).toEqual({ bidderId: ivan, amount: 4_000 });
    expect(await isActive(taras, lotId)).toBe(false);
    const [notice] = await outbidNotices(taras, lotId);
    expect(notice.payload).toMatchObject({ autoBidExhausted: true, reason: AutoBidStopReason.OUTBID });
  });

  it('caps an auto-bid at the available funds and stops it when they run out', async () => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();
    const poor = await createUser(UserRole.BIDDER, 2_000);

    await setAuto(taras, lotId, 5_000);
    await setAuto(poor, lotId, 50_000);

    expect(await getLeader(lotId)).toEqual({ bidderId: taras, amount: 2_000 + MIN_STEP });
    expect(await getFrozen(poor)).toBe(0);
    expect(await isActive(poor, lotId)).toBe(false);
    const [notice] = await outbidNotices(poor, lotId);
    expect(notice.payload).toMatchObject({ autoBidExhausted: true, reason: AutoBidStopReason.INSUFFICIENT_FUNDS });
  });

  it('keeps frozen funds equal to the leading bid after a fight', async () => {
    const { lotId } = await createLiveLot();
    const users = await Promise.all([createUser(), createUser(), createUser()]);

    await setAuto(users[0], lotId, 4_000);
    await setAuto(users[1], lotId, 6_000);
    await bids.placeBid(users[2], lotId, 4_500, randomUUID());
    await setAuto(users[2], lotId, 8_000);

    const leader = await getLeader(lotId);
    expect(leader?.bidderId).toBe(users[2]);

    for (const userId of users) {
      expect(await getFrozen(userId)).toBe(userId === leader?.bidderId ? leader.amount : 0);
    }
  });

  it('extends the auction only once for a burst of auto-bids', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + 30_000));
    const taras = await createUser();
    const iryna = await createUser();
    const ivan = await createUser();

    await prisma.autoBid.createMany({
      data: [
        { lotId, userId: taras, maxAmount: 5_000 },
        { lotId, userId: iryna, maxAmount: 3_000 },
      ],
    });

    await bids.placeBid(ivan, lotId, START_PRICE, randomUUID());

    const lot = await getLot(lotId);
    expect(lot.bidCount).toBe(2);
    expect(lot.currentPrice).toBe(3_000 + MIN_STEP);
    expect(lot.extensionCount).toBe(1);
    expect(await prisma.lotEvent.count({ where: { lotId, type: LotEventType.LOT_EXTENDED } })).toBe(1);
  });

  it('rejects auto-bids from the seller and below the minimum', async () => {
    const { lotId, sellerId } = await createLiveLot();
    const taras = await createUser();

    await expect(setAuto(sellerId, lotId, 5_000)).rejects.toBeInstanceOf(ForbiddenException);
    await expect(setAuto(taras, lotId, START_PRICE - 1)).rejects.toBeInstanceOf(ConflictException);
  });

  it('stops answering after the auto-bid is cancelled', async () => {
    const { lotId } = await createLiveLot();
    const taras = await createUser();
    const ivan = await createUser();

    await setAuto(taras, lotId, 5_000);
    await autoBids.cancelAutoBid({ userId: taras, lotId });
    await bids.placeBid(ivan, lotId, 2_000, randomUUID());

    expect(await getLeader(lotId)).toEqual({ bidderId: ivan, amount: 2_000 });
  });
});

import { HttpException } from '@nestjs/common';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { execSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Queue } from 'bullmq';
import { AuctionSchedulerService } from '../src/api/auction-scheduler/auction-scheduler.service.js';
import type { AuctionJobData, AuctionJobName } from '../src/api/auction-scheduler/types/types.js';
import { BidsService } from '../src/api/bids/bids.service.js';
import { LotsService } from '../src/api/lots/lots.service.js';
import { NotificationsService } from '../src/api/notifications/notifications.service.js';
import { RealtimeService } from '../src/api/realtime/realtime.service.js';
import { WalletService } from '../src/api/wallet/wallet.service.js';
import { ErrorCode } from '../src/common/constants/error-codes.js';
import {
  LotStatus,
  UserRole,
  WalletTransactionType,
} from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

const STARTING_BALANCE = 100_000;
const START_PRICE = 1_000;
const MIN_STEP = 100;
const HOUR_MS = 60 * 60 * 1000;

let container: StartedPostgreSqlContainer;
let prisma: PrismaService;
let wallets: WalletService;
let bids: BidsService;

const codeOf = (reason: unknown): string | undefined =>
  reason instanceof HttpException
    ? (reason.getResponse() as { code?: string }).code
    : undefined;

const createUser = async (
  role: UserRole = UserRole.BIDDER,
  balance = STARTING_BALANCE,
): Promise<string> => {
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

const createBidders = (
  count: number,
  balance = STARTING_BALANCE,
): Promise<string[]> =>
  Promise.all(
    Array.from({ length: count }, () => createUser(UserRole.BIDDER, balance)),
  );

const createLiveLot = async (sellerId: string): Promise<number> => {
  const lot = await prisma.lot.create({
    data: {
      sellerId,
      title: 'Test lot',
      status: LotStatus.LIVE,
      startPrice: START_PRICE,
      minStep: MIN_STEP,
      currentPrice: START_PRICE,
      startsAt: new Date(Date.now() - HOUR_MS),
      endsAt: new Date(Date.now() + HOUR_MS),
    },
    select: { id: true },
  });
  return lot.id;
};

const getWallet = (userId: string) =>
  prisma.wallet.findUniqueOrThrow({
    where: { userId },
    select: { id: true, balance: true, frozen: true },
  });

const frozenFromLedger = async (walletId: string): Promise<number> => {
  const rows = await prisma.walletTransaction.groupBy({
    by: ['type'],
    where: { walletId },
    _sum: { amount: true },
  });
  const sum = (type: WalletTransactionType) =>
    rows.find((row) => row.type === type)?._sum.amount ?? 0;
  return (
    sum(WalletTransactionType.FREEZE) -
    sum(WalletTransactionType.UNFREEZE) -
    sum(WalletTransactionType.CHARGE)
  );
};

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
  const scheduler = new AuctionSchedulerService(queueStub, prisma, new LotsService(prisma, realtime), wallets, realtime, notifications);
  bids = new BidsService(prisma, wallets, scheduler, realtime, notifications);
});

afterAll(async () => {
  await prisma?.$disconnect();
  await container?.stop();
});

describe('concurrent bids', () => {
  it('accepts exactly one of many simultaneous bids with the same amount', async () => {
    const lotId = await createLiveLot(await createUser(UserRole.SELLER));
    const bidders = await createBidders(10);

    const results = await Promise.allSettled(
      bidders.map((bidderId) =>
        bids.placeBid(bidderId, lotId, START_PRICE, randomUUID()),
      ),
    );

    const fulfilled = results.filter((result) => result.status === 'fulfilled');
    const rejected = results.filter((result) => result.status === 'rejected');

    expect(fulfilled).toHaveLength(1);
    expect(
      rejected.every(
        (result) => codeOf(result.reason) === ErrorCode.BID_TOO_LOW,
      ),
    ).toBe(true);

    const lot = await prisma.lot.findUniqueOrThrow({ where: { id: lotId } });
    expect(lot.bidCount).toBe(1);
    expect(lot.currentPrice).toBe(START_PRICE);
    expect(await prisma.bid.count({ where: { lotId } })).toBe(1);
  });

  it('creates a single bid for repeated requests with the same idempotency key', async () => {
    const lotId = await createLiveLot(await createUser(UserRole.SELLER));
    const [bidderId] = await createBidders(1);
    const key = randomUUID();

    const results = await Promise.all(
      Array.from({ length: 5 }, () =>
        bids.placeBid(bidderId, lotId, START_PRICE, key),
      ),
    );

    expect(new Set(results.map((result) => result.bid.id)).size).toBe(1);
    expect(await prisma.bid.count({ where: { lotId } })).toBe(1);
    expect((await getWallet(bidderId)).frozen).toBe(START_PRICE);
  });
});

describe('my bids', () => {
  it('returns the user’s lots with lead status and stable pagination', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const [bidderId, rivalId] = await createBidders(2);
    const outbidLotId = await createLiveLot(sellerId);
    const leadingLotId = await createLiveLot(sellerId);
    const rivalOnlyLotId = await createLiveLot(sellerId);

    await bids.placeBid(bidderId, outbidLotId, START_PRICE, randomUUID());
    await bids.placeBid(rivalId, outbidLotId, START_PRICE + MIN_STEP, randomUUID());
    await bids.placeBid(bidderId, leadingLotId, START_PRICE, randomUUID());
    await bids.placeBid(rivalId, rivalOnlyLotId, START_PRICE, randomUUID());

    const firstPage = await bids.getMyBids(bidderId, {
      status: 'active',
      limit: 1,
    });
    expect(firstPage.items).toMatchObject([
      { lotId: leadingLotId, myBidAmount: START_PRICE, isLeading: true },
    ]);
    expect(firstPage.nextCursor).toBe(leadingLotId);

    const secondPage = await bids.getMyBids(bidderId, {
      status: 'active',
      cursor: firstPage.nextCursor ?? undefined,
      limit: 1,
    });
    expect(secondPage.items).toMatchObject([
      { lotId: outbidLotId, myBidAmount: START_PRICE, isLeading: false },
    ]);
    expect(secondPage.nextCursor).toBeNull();

    await prisma.lot.update({
      where: { id: leadingLotId },
      data: { status: LotStatus.SOLD, winnerId: bidderId },
    });
    const ended = await bids.getMyBids(bidderId, {
      status: 'ended',
      limit: 10,
    });
    expect(ended.items).toMatchObject([
      { lotId: leadingLotId, isWinner: true },
    ]);
  });
});

describe('wallet invariants', () => {
  it('keeps balances non-negative and frozen funds equal to the leading bid under competition', async () => {
    const lotId = await createLiveLot(await createUser(UserRole.SELLER));
    const bidders = await createBidders(8);

    await Promise.allSettled(
      bidders.map((bidderId, index) =>
        bids.placeBid(
          bidderId,
          lotId,
          START_PRICE + index * MIN_STEP,
          randomUUID(),
        ),
      ),
    );

    const lot = await prisma.lot.findUniqueOrThrow({ where: { id: lotId } });
    const placed = await prisma.bid.findMany({
      where: { lotId },
      orderBy: { amount: 'desc' },
    });
    const leader = placed[0];

    expect(placed.length).toBeGreaterThan(0);
    expect(lot.bidCount).toBe(placed.length);
    expect(lot.currentPrice).toBe(leader.amount);

    let totalFrozen = 0;

    for (const bidderId of bidders) {
      const wallet = await getWallet(bidderId);

      expect(wallet.balance).toBe(STARTING_BALANCE);
      expect(wallet.frozen).toBeGreaterThanOrEqual(0);
      expect(wallet.frozen).toBeLessThanOrEqual(wallet.balance);
      expect(wallet.frozen).toBe(await frozenFromLedger(wallet.id));
      expect(wallet.frozen).toBe(
        bidderId === leader.bidderId ? leader.amount : 0,
      );

      totalFrozen += wallet.frozen;
    }

    expect(totalFrozen).toBe(leader.amount);
  });

  it('rejects a bid without enough available funds and changes nothing', async () => {
    const lotId = await createLiveLot(await createUser(UserRole.SELLER));
    const [bidderId] = await createBidders(1, START_PRICE - 1);

    const attempt = bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());

    await expect(attempt).rejects.toSatisfy(
      (error) => codeOf(error) === ErrorCode.WALLET_INSUFFICIENT_FUNDS,
    );
    expect(await getWallet(bidderId)).toMatchObject({
      balance: START_PRICE - 1,
      frozen: 0,
    });
    expect(await prisma.bid.count({ where: { lotId } })).toBe(0);
  });

  it('releases funds of the outbid user', async () => {
    const lotId = await createLiveLot(await createUser(UserRole.SELLER));
    const [first, second] = await createBidders(2);

    await bids.placeBid(first, lotId, START_PRICE, randomUUID());
    await bids.placeBid(second, lotId, START_PRICE + MIN_STEP, randomUUID());

    expect((await getWallet(first)).frozen).toBe(0);
    expect((await getWallet(second)).frozen).toBe(START_PRICE + MIN_STEP);
  });

  it('freezes only the difference when the leader raises own bid', async () => {
    const lotId = await createLiveLot(await createUser(UserRole.SELLER));
    const [bidderId] = await createBidders(1);

    await bids.placeBid(bidderId, lotId, START_PRICE, randomUUID());
    await bids.placeBid(bidderId, lotId, START_PRICE * 2, randomUUID());

    expect((await getWallet(bidderId)).frozen).toBe(START_PRICE * 2);
  });

  it('forbids the seller to bid on own lot', async () => {
    const sellerId = await createUser(UserRole.SELLER);
    const lotId = await createLiveLot(sellerId);

    const attempt = bids.placeBid(sellerId, lotId, START_PRICE, randomUUID());

    await expect(attempt).rejects.toSatisfy(
      (error) => codeOf(error) === ErrorCode.BID_OWN_LOT,
    );
  });
});

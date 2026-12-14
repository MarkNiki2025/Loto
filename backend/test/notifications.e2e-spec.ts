import { NotFoundException } from '@nestjs/common';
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
import { RealtimeEvent, userRoom } from '../src/api/realtime/constants/realtime.constants.js';
import { RealtimeService } from '../src/api/realtime/realtime.service.js';
import { WalletService } from '../src/api/wallet/wallet.service.js';
import { LotStatus, NotificationType, UserRole } from '../src/generated/prisma/client.js';
import { PrismaService } from '../src/infra/prisma/prisma.service.js';

const STARTING_BALANCE = 100_000;
const START_PRICE = 1_000;
const MIN_STEP = 100;
const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;

interface Emitted {
  room: string;
  event: string;
  data: { type: NotificationType; payload: Record<string, unknown> };
}

let container: StartedPostgreSqlContainer;
let prisma: PrismaService;
let bids: BidsService;
let scheduler: AuctionSchedulerService;
let notifications: NotificationsService;
const emitted: Emitted[] = [];

const fakeServer = {
  to: (room: string) => ({
    emit: (event: string, data: Emitted['data']) => {
      emitted.push({ room, event, data });
      return true;
    },
  }),
} as unknown as Server;

const notificationsSent = () => emitted.filter(({ event }) => event === RealtimeEvent.NOTIFICATION);

const createUser = async (role: UserRole = UserRole.BIDDER): Promise<{ id: string; username: string }> => {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `${suffix}@test.dev`,
      username: `user_${suffix}`,
      passwordHash: 'not-used',
      role,
      wallet: { create: { balance: STARTING_BALANCE } },
    },
    select: { id: true, username: true },
  });
};

const createLiveLot = async (endsAt: Date): Promise<{ lotId: number; sellerId: string }> => {
  const seller = await createUser(UserRole.SELLER);
  const lot = await prisma.lot.create({
    data: {
      sellerId: seller.id,
      title: 'Notification lot',
      status: LotStatus.LIVE,
      startPrice: START_PRICE,
      minStep: MIN_STEP,
      currentPrice: START_PRICE,
      startsAt: new Date(Date.now() - HOUR_MS),
      endsAt,
    },
    select: { id: true },
  });
  return { lotId: lot.id, sellerId: seller.id };
};

const findNotifications = (userId: string, type?: NotificationType) =>
  prisma.notification.findMany({ where: { userId, ...(type ? { type } : {}) }, orderBy: { id: 'asc' } });

beforeAll(async () => {
  container = await new PostgreSqlContainer('postgres:17-alpine').start();
  process.env.DATABASE_URL = container.getConnectionUri();

  execSync('npx prisma migrate deploy', { env: process.env, stdio: 'ignore' });

  prisma = new PrismaService();
  await prisma.$connect();
  const wallets = new WalletService(prisma);
  const queueStub = { add: async () => undefined } as unknown as Queue<AuctionJobData, void, AuctionJobName>;

  const realtime = new RealtimeService(prisma);
  realtime.attach(fakeServer);
  notifications = new NotificationsService(prisma, realtime, {
    add: async () => undefined,
  });
  const lots = new LotsService(prisma, realtime);
  scheduler = new AuctionSchedulerService(queueStub, prisma, lots, wallets, realtime, notifications);
  bids = new BidsService(prisma, wallets, scheduler, realtime, notifications);
});

beforeEach(() => {
  emitted.length = 0;
});

afterAll(async () => {
  await prisma?.$disconnect();
  await container?.stop();
});

describe('notifications', () => {
  it('notifies the previous leader when outbid', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + HOUR_MS));
    const first = await createUser();
    const second = await createUser();

    await bids.placeBid(first.id, lotId, START_PRICE, randomUUID());
    await bids.placeBid(second.id, lotId, START_PRICE + MIN_STEP, randomUUID());

    const [stored] = await findNotifications(first.id, NotificationType.OUTBID);
    expect(stored.payload).toMatchObject({
      lotId,
      lotTitle: 'Notification lot',
      amount: START_PRICE + MIN_STEP,
      byUsername: second.username,
    });

    expect(notificationsSent()).toHaveLength(1);
    expect(notificationsSent()[0].room).toBe(userRoom(first.id));
    expect(notificationsSent()[0].data.type).toBe(NotificationType.OUTBID);
  });

  it('does not notify a leader who raises their own bid', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + HOUR_MS));
    const bidder = await createUser();

    await bids.placeBid(bidder.id, lotId, START_PRICE, randomUUID());
    await bids.placeBid(bidder.id, lotId, START_PRICE + MIN_STEP, randomUUID());

    expect(await findNotifications(bidder.id)).toHaveLength(0);
    expect(notificationsSent()).toHaveLength(0);
  });

  it('does not create notifications for rejected bids', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + HOUR_MS));
    const first = await createUser();
    const second = await createUser();

    await bids.placeBid(first.id, lotId, START_PRICE, randomUUID());
    await expect(bids.placeBid(second.id, lotId, START_PRICE, randomUUID())).rejects.toThrow();

    expect(await findNotifications(first.id)).toHaveLength(0);
  });

  it('notifies the winner and the seller when the lot is sold', async () => {
    const { lotId, sellerId } = await createLiveLot(new Date(Date.now() + HOUR_MS));
    const winner = await createUser();

    await bids.placeBid(winner.id, lotId, START_PRICE, randomUUID());
    await prisma.lot.update({ where: { id: lotId }, data: { endsAt: new Date(Date.now() - 1_000) } });
    emitted.length = 0;

    await scheduler.closeLot(lotId);

    const [won] = await findNotifications(winner.id, NotificationType.WON);
    const [sold] = await findNotifications(sellerId, NotificationType.LOT_SOLD);
    expect(won.payload).toMatchObject({ lotId, amount: START_PRICE });
    expect(sold.payload).toMatchObject({ lotId, amount: START_PRICE, winnerUsername: winner.username });
    expect(notificationsSent().map(({ room }) => room).sort()).toEqual([userRoom(winner.id), userRoom(sellerId)].sort());
  });

  it('notifies every bidder once that the lot is ending', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + 3 * MINUTE_MS));
    const first = await createUser();
    const second = await createUser();

    await bids.placeBid(first.id, lotId, START_PRICE, randomUUID());
    await bids.placeBid(second.id, lotId, START_PRICE + MIN_STEP, randomUUID());
    await bids.placeBid(first.id, lotId, START_PRICE + 2 * MIN_STEP, randomUUID());

    expect(await scheduler.notifyEnding(lotId)).toBe(2);
    expect(await scheduler.notifyEnding(lotId)).toBe(0);

    const late = await createUser();
    await bids.placeBid(late.id, lotId, START_PRICE + 3 * MIN_STEP, randomUUID());

    expect(await scheduler.notifyEnding(lotId)).toBe(1);
    expect(await findNotifications(first.id, NotificationType.LOT_ENDING)).toHaveLength(1);
    expect(await findNotifications(late.id, NotificationType.LOT_ENDING)).toHaveLength(1);
  });

  it('does not send ending notices for lots that are no longer live', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + 3 * MINUTE_MS));
    const bidder = await createUser();
    await bids.placeBid(bidder.id, lotId, START_PRICE, randomUUID());
    await prisma.lot.update({ where: { id: lotId }, data: { status: LotStatus.CANCELLED } });

    expect(await scheduler.notifyEnding(lotId)).toBe(0);
  });

  it('lists, counts and marks notifications as read', async () => {
    const { lotId } = await createLiveLot(new Date(Date.now() + HOUR_MS));
    const user = await createUser();
    const rival = await createUser();

    for (let step = 0; step < 3; step += 1) {
      await bids.placeBid(user.id, lotId, START_PRICE + 2 * step * MIN_STEP, randomUUID());
      await bids.placeBid(rival.id, lotId, START_PRICE + (2 * step + 1) * MIN_STEP, randomUUID());
    }

    expect(await notifications.countUnread(user.id)).toEqual({ count: 3 });

    const firstPage = await notifications.list(user.id, { limit: 2, unreadOnly: false });
    expect(firstPage.items).toHaveLength(2);
    expect(firstPage.nextCursor).not.toBeNull();

    const secondPage = await notifications.list(user.id, {
      limit: 2,
      unreadOnly: false,
      cursor: firstPage.nextCursor ?? undefined,
    });
    expect(secondPage.items).toHaveLength(1);
    expect(secondPage.nextCursor).toBeNull();

    const read = await notifications.markRead(user.id, firstPage.items[0].id);
    expect(read.readAt).not.toBeNull();
    expect(await notifications.countUnread(user.id)).toEqual({ count: 2 });

    const unread = await notifications.list(user.id, { limit: 10, unreadOnly: true });
    expect(unread.items.map(({ id }) => id)).not.toContain(firstPage.items[0].id);

    await expect(notifications.markRead(rival.id, firstPage.items[0].id)).rejects.toBeInstanceOf(NotFoundException);
    await expect(notifications.markRead(user.id, 'not-a-uuid')).rejects.toBeInstanceOf(NotFoundException);

    expect(await notifications.markAllRead(user.id)).toEqual({ updated: 2 });
    expect(await notifications.countUnread(user.id)).toEqual({ count: 0 });
  });
});

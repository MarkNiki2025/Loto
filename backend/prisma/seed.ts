import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import {
  LotStatus,
  type Prisma,
  PrismaClient,
  WalletTransactionType,
} from '../src/generated/prisma/client.js';
import { LotEventType } from '../src/common/constants/lot-events.js';
import { hashPassword } from '../src/utils/password.js';
import {
  categories,
  DEMO_PASSWORD,
  lots,
  users,
} from './seed/demo-data.js';
import type { DemoLot, WalletChange } from './seed/types.js';

const MINUTE_MS = 60_000;

const STARTED_STATUSES: LotStatus[] = [
  LotStatus.LIVE,
  LotStatus.SOLD,
  LotStatus.UNSOLD,
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const minutesFromNow = (minutes: number | null): Date | null =>
  minutes === null ? null : new Date(Date.now() + minutes * MINUTE_MS);

const seedCategories = async (): Promise<Map<string, number>> => {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { nameUk: category.nameUk, nameEn: category.nameEn },
      create: category,
    });
  }

  const rows = await prisma.category.findMany({ select: { id: true, slug: true } });
  return new Map(rows.map(({ id, slug }) => [slug, id]));
};

const seedUsers = async (): Promise<Map<string, string>> => {
  const ids = new Map<string, string>();

  for (const { balance, ...data } of users) {
    const user = await prisma.user.upsert({
      where: { username: data.username },
      update: { email: data.email, role: data.role },
      create: { ...data, passwordHash: await hashPassword(DEMO_PASSWORD) },
      select: { id: true },
    });
    ids.set(data.username, user.id);

    const wallet = await prisma.wallet.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
      select: { id: true, balance: true, frozen: true },
    });

    const topUp = balance - wallet.balance;

    if (topUp > 0) {
      await prisma.$transaction([
        prisma.wallet.update({ where: { id: wallet.id }, data: { balance } }),
        prisma.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: WalletTransactionType.DEPOSIT,
            amount: topUp,
            balanceAfter: balance,
            frozenAfter: wallet.frozen,
          },
        }),
      ]);
    }
  }

  return ids;
};

const changeWallet = async (
  tx: Prisma.TransactionClient,
  userId: string,
  type: WalletTransactionType,
  amount: number,
  change: WalletChange,
  lotId: number,
): Promise<void> => {
  const wallet = await tx.wallet.findUniqueOrThrow({ where: { userId } });
  const next = {
    balance: wallet.balance + change.balance,
    frozen: wallet.frozen + change.frozen,
  };

  await tx.wallet.update({ where: { id: wallet.id }, data: next });
  await tx.walletTransaction.create({
    data: {
      walletId: wallet.id,
      type,
      amount,
      balanceAfter: next.balance,
      frozenAfter: next.frozen,
      lotId,
    },
  });
};

const seedLot = async (
  demo: DemoLot,
  userIds: Map<string, string>,
  categoryIds: Map<string, number>,
): Promise<void> => {
  const idOf = (username: string): string => {
    const id = userIds.get(username);
    if (!id) {
      throw new Error(`Unknown demo user ${username}`);
    }
    return id;
  };

  const startsAt = minutesFromNow(demo.startsInMinutes);
  const endsAt = minutesFromNow(demo.endsInMinutes);
  const leader = demo.bids.at(-1);
  const isStarted = STARTED_STATUSES.includes(demo.status);
  const isPublished = isStarted || demo.status === LotStatus.SCHEDULED;

  await prisma.$transaction(async (tx) => {
    const lot = await tx.lot.create({
      data: {
        sellerId: idOf(demo.seller),
        categoryId: categoryIds.get(demo.category) ?? null,
        title: demo.title,
        description: demo.description,
        status: demo.status,
        startPrice: demo.startPrice,
        minStep: demo.minStep,
        currentPrice: leader?.amount ?? (isPublished ? demo.startPrice : null),
        bidCount: demo.bids.length,
        startsAt,
        endsAt,
        winnerId:
          demo.status === LotStatus.SOLD && leader ? idOf(leader.bidder) : null,
      },
      select: { id: true },
    });

    if (isStarted && startsAt) {
      await tx.lotEvent.create({
        data: {
          lotId: lot.id,
          type: LotEventType.LOT_STARTED,
          payload: { status: LotStatus.LIVE, endsAt: endsAt?.toISOString() ?? null },
          createdAt: startsAt,
        },
      });
    }

    let previousLeaderId: string | null = null;

    for (const [index, demoBid] of demo.bids.entries()) {
      const bidderId = idOf(demoBid.bidder);
      const createdAt = new Date(Date.now() - demoBid.minutesAgo * MINUTE_MS);

      const bid = await tx.bid.create({
        data: {
          lotId: lot.id,
          bidderId,
          amount: demoBid.amount,
          idempotencyKey: `seed-${lot.id}-${index}`,
          createdAt,
        },
        select: { id: true },
      });

      await tx.lotEvent.create({
        data: {
          lotId: lot.id,
          type: LotEventType.BID_PLACED,
          payload: {
            bidId: bid.id,
            bidderId,
            bidderUsername: demoBid.bidder,
            amount: demoBid.amount,
            isAuto: false,
            outbidUserId: previousLeaderId === bidderId ? null : previousLeaderId,
            currentPrice: demoBid.amount,
            bidCount: index + 1,
          },
          createdAt,
        },
      });

      previousLeaderId = bidderId;
    }

    if (!leader) {
      if (demo.status === LotStatus.UNSOLD && endsAt) {
        await tx.lotEvent.create({
          data: {
            lotId: lot.id,
            type: LotEventType.LOT_CLOSED,
            payload: { status: LotStatus.UNSOLD },
            createdAt: endsAt,
          },
        });
      }
      return;
    }

    const leaderId = idOf(leader.bidder);

    await changeWallet(
      tx,
      leaderId,
      WalletTransactionType.FREEZE,
      leader.amount,
      { balance: 0, frozen: leader.amount },
      lot.id,
    );

    if (demo.status !== LotStatus.SOLD) {
      return;
    }

    await changeWallet(
      tx,
      leaderId,
      WalletTransactionType.CHARGE,
      leader.amount,
      { balance: -leader.amount, frozen: -leader.amount },
      lot.id,
    );
    await changeWallet(
      tx,
      idOf(demo.seller),
      WalletTransactionType.PAYOUT,
      leader.amount,
      { balance: leader.amount, frozen: 0 },
      lot.id,
    );

    await tx.lotEvent.create({
      data: {
        lotId: lot.id,
        type: LotEventType.LOT_CLOSED,
        payload: {
          status: LotStatus.SOLD,
          winnerId: leaderId,
          finalPrice: leader.amount,
        },
        createdAt: endsAt ?? new Date(),
      },
    });
  });
};

const seedLots = async (
  userIds: Map<string, string>,
  categoryIds: Map<string, number>,
): Promise<number> => {
  if ((await prisma.lot.count()) > 0) {
    return 0;
  }

  for (const demo of lots) {
    await seedLot(demo, userIds, categoryIds);
  }

  return lots.length;
};

try {
  const categoryIds = await seedCategories();
  const userIds = await seedUsers();
  const lotCount = await seedLots(userIds, categoryIds);

  console.log(
    lotCount > 0
      ? `Seed completed: ${lotCount} demo lots created.`
      : 'Seed completed: lots already exist, demo lots skipped.',
  );
  console.log(`Demo password for all users: ${DEMO_PASSWORD}`);
} finally {
  await prisma.$disconnect();
}

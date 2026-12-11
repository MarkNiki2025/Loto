import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, UserRole, WalletTransactionType } from '../src/generated/prisma/client.js';
import { hashPassword } from '../src/utils/password.js';

const DEMO_PASSWORD = 'password123';
const DEMO_BALANCE = 50_000;

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const categories = [
  { slug: 'watches', nameUk: 'Годинники', nameEn: 'Watches' },
  { slug: 'art', nameUk: 'Мистецтво', nameEn: 'Art' },
  { slug: 'tech', nameUk: 'Техніка', nameEn: 'Electronics' },
  { slug: 'collectibles', nameUk: 'Колекціонування', nameEn: 'Collectibles' },
];

const users = [
  { email: 'admin@livebid.dev', username: 'admin', role: UserRole.ADMIN, balance: 0 },
  { email: 'seller@livebid.dev', username: 'seller', role: UserRole.SELLER, balance: DEMO_BALANCE },
  { email: 'taras@livebid.dev', username: 'Taras_K', role: UserRole.BIDDER, balance: DEMO_BALANCE },
  { email: 'iryna@livebid.dev', username: 'Iryna', role: UserRole.BIDDER, balance: DEMO_BALANCE },
];

const seedCategories = async () => {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { nameUk: category.nameUk, nameEn: category.nameEn },
      create: category,
    });
  }
};

const seedUsers = async () => {
  for (const { balance, ...data } of users) {
    const user = await prisma.user.upsert({
      where: { email: data.email },
      update: { username: data.username, role: data.role },
      create: { ...data, passwordHash: await hashPassword(DEMO_PASSWORD) },
      select: { id: true },
    });

    const wallet = await prisma.wallet.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id },
      select: { id: true, balance: true, frozen: true },
    });

    if (balance > 0 && wallet.balance === 0) {
      await prisma.$transaction([
        prisma.wallet.update({ where: { id: wallet.id }, data: { balance } }),
        prisma.walletTransaction.create({
          data: {
            walletId: wallet.id,
            type: WalletTransactionType.DEPOSIT,
            amount: balance,
            balanceAfter: balance,
            frozenAfter: wallet.frozen,
          },
        }),
      ]);
    }
  }
};

try {
  await seedCategories();
  await seedUsers();
  console.log(`Seed completed. Demo password for all users: ${DEMO_PASSWORD}`);
} finally {
  await prisma.$disconnect();
}

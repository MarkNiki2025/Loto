import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { apiError, ErrorCode } from '../../common/constants/error-codes.js';
import {
  type Prisma,
  WalletTransactionType,
} from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import type { TransactionsQueryDto } from './dto/transactions-query.dto.js';
import type { WalletResponseDto } from './dto/wallet-response.dto.js';
import type { WalletTransactionsPageDto } from './dto/wallet-transaction-response.dto.js';
import type { LockedWallet, WalletAmounts } from './types/type.js';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async getWallet(userId: string): Promise<WalletResponseDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
      select: { balance: true, frozen: true },
    });

    if (!wallet) {
      throw this.walletNotFound();
    }

    return this.toResponse(wallet);
  }

  async getTransactions(
    userId: string,
    query: TransactionsQueryDto,
  ): Promise<WalletTransactionsPageDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!wallet) {
      throw this.walletNotFound();
    }

    const rows = await this.prisma.walletTransaction.findMany({
      where: {
        walletId: wallet.id,
        ...(query.cursor ? { id: { lt: query.cursor } } : {}),
      },
      orderBy: { id: 'desc' },
      take: query.limit + 1,
      select: {
        id: true,
        type: true,
        amount: true,
        balanceAfter: true,
        frozenAfter: true,
        createdAt: true,
        lot: { select: { id: true, title: true } },
      },
    });

    const items = rows.slice(0, query.limit);
    const hasMore = rows.length > query.limit;

    return { items, nextCursor: hasMore ? (items.at(-1)?.id ?? null) : null };
  }

  deposit(userId: string, amount: number): Promise<WalletResponseDto> {
    return this.prisma.$transaction(async (tx) => {
      const wallet = await this.lockOne(tx, userId);
      const balance = wallet.balance + amount;

      await tx.wallet.update({ where: { id: wallet.id }, data: { balance } });
      await this.record(tx, wallet.id, WalletTransactionType.DEPOSIT, amount, {
        balance,
        frozen: wallet.frozen,
      });

      return this.toResponse({ balance, frozen: wallet.frozen });
    });
  }

  async lockWallets(
    tx: Prisma.TransactionClient,
    userIds: string[],
  ): Promise<Map<string, LockedWallet>> {
    const uniqueIds = [...new Set(userIds)];

    const rows = await tx.$queryRaw<LockedWallet[]>`
      SELECT "id", "userId", "balance", "frozen"
      FROM "Wallet"
      WHERE "userId" = ANY(${uniqueIds}::uuid[])
      ORDER BY "id"
      FOR UPDATE
    `;

    return new Map(rows.map((row) => [row.userId, row]));
  }

  async lockOne(
    tx: Prisma.TransactionClient,
    userId: string,
  ): Promise<LockedWallet> {
    const wallet = (await this.lockWallets(tx, [userId])).get(userId);

    if (!wallet) {
      throw this.walletNotFound();
    }

    return wallet;
  }

  async freeze(
    tx: Prisma.TransactionClient,
    wallet: LockedWallet,
    amount: number,
    lotId: number,
  ): Promise<LockedWallet> {
    if (amount === 0) {
      return wallet;
    }

    const available = wallet.balance - wallet.frozen;

    if (available < amount) {
      throw new ConflictException(
        apiError(
          ErrorCode.WALLET_INSUFFICIENT_FUNDS,
          'Insufficient available funds',
          [
            {
              field: 'amount',
              rule: 'insufficientFunds',
              params: { available, required: amount },
            },
          ],
        ),
      );
    }

    return this.apply(
      tx,
      wallet,
      WalletTransactionType.FREEZE,
      amount,
      {
        balance: wallet.balance,
        frozen: wallet.frozen + amount,
      },
      lotId,
    );
  }

  unfreeze(
    tx: Prisma.TransactionClient,
    wallet: LockedWallet,
    amount: number,
    lotId: number,
  ): Promise<LockedWallet> {
    return this.apply(
      tx,
      wallet,
      WalletTransactionType.UNFREEZE,
      amount,
      {
        balance: wallet.balance,
        frozen: wallet.frozen - amount,
      },
      lotId,
    );
  }

  charge(
    tx: Prisma.TransactionClient,
    wallet: LockedWallet,
    amount: number,
    lotId: number,
  ): Promise<LockedWallet> {
    return this.apply(
      tx,
      wallet,
      WalletTransactionType.CHARGE,
      amount,
      {
        balance: wallet.balance - amount,
        frozen: wallet.frozen - amount,
      },
      lotId,
    );
  }

  payout(
    tx: Prisma.TransactionClient,
    wallet: LockedWallet,
    amount: number,
    lotId: number,
  ): Promise<LockedWallet> {
    return this.apply(
      tx,
      wallet,
      WalletTransactionType.PAYOUT,
      amount,
      {
        balance: wallet.balance + amount,
        frozen: wallet.frozen,
      },
      lotId,
    );
  }

  private async apply(
    tx: Prisma.TransactionClient,
    wallet: LockedWallet,
    type: WalletTransactionType,
    amount: number,
    next: WalletAmounts,
    lotId: number,
  ): Promise<LockedWallet> {
    await tx.wallet.update({ where: { id: wallet.id }, data: next });
    await this.record(tx, wallet.id, type, amount, next, lotId);
    return { ...wallet, ...next };
  }

  private async record(
    tx: Prisma.TransactionClient,
    walletId: string,
    type: WalletTransactionType,
    amount: number,
    after: WalletAmounts,
    lotId?: number,
  ): Promise<void> {
    await tx.walletTransaction.create({
      data: {
        walletId,
        type,
        amount,
        balanceAfter: after.balance,
        frozenAfter: after.frozen,
        lotId,
      },
    });
  }

  private toResponse({ balance, frozen }: WalletAmounts): WalletResponseDto {
    return { balance, frozen, available: balance - frozen };
  }

  private walletNotFound(): NotFoundException {
    return new NotFoundException(
      apiError(ErrorCode.WALLET_NOT_FOUND, 'Wallet not found'),
    );
  }
}

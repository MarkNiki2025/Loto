import { Type } from 'class-transformer';
import { IsInt, IsOptional, Matches, Max, Min } from 'class-validator';
import {
  UUID_PATTERN,
  WALLET_TRANSACTIONS_DEFAULT_LIMIT,
  WALLET_TRANSACTIONS_MAX_LIMIT,
} from '../constants/wallet.constants.js';

export class TransactionsQueryDto {
  @IsOptional()
  @Matches(UUID_PATTERN)
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(WALLET_TRANSACTIONS_MAX_LIMIT)
  limit: number = WALLET_TRANSACTIONS_DEFAULT_LIMIT;
}

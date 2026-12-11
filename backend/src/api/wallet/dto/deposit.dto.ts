import { IsInt, Max, Min } from 'class-validator';
import { WALLET_MAX_DEPOSIT } from '../constants/wallet.constants.js';

export class DepositDto {
  @IsInt()
  @Min(1)
  @Max(WALLET_MAX_DEPOSIT)
  amount: number;
}

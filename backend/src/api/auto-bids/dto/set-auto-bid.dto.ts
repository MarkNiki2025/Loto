import { IsInt, Max, Min } from 'class-validator';
import { LOT_MAX_PRICE } from '../../lots/constants/lot-limits.js';

export class SetAutoBidDto {
  @IsInt()
  @Min(1)
  @Max(LOT_MAX_PRICE)
  maxAmount: number;
}

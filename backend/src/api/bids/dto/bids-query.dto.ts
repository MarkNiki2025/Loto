import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';
import {
  BIDS_DEFAULT_LIMIT,
  BIDS_MAX_LIMIT,
} from '../constants/bid.constants.js';

export class BidsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cursor?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(BIDS_MAX_LIMIT)
  limit: number = BIDS_DEFAULT_LIMIT;
}

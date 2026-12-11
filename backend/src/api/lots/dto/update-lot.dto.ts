import { Transform, Type } from 'class-transformer';
import {
  IsDate,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import {
  LOT_DESCRIPTION_MAX_LENGTH,
  LOT_MAX_PRICE,
  LOT_TITLE_MAX_LENGTH,
  LOT_TITLE_MIN_LENGTH,
} from '../constants/lot-limits.js';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateLotDto {
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MinLength(LOT_TITLE_MIN_LENGTH)
  @MaxLength(LOT_TITLE_MAX_LENGTH)
  title?: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(LOT_DESCRIPTION_MAX_LENGTH)
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  categoryId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(LOT_MAX_PRICE)
  startPrice?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(LOT_MAX_PRICE)
  minStep?: number;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  startsAt?: Date;

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  endsAt?: Date;
}

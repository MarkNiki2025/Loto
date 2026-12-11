import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import {
  CATALOG_DEFAULT_LIMIT,
  CATALOG_MAX_LIMIT,
  CATALOG_SEARCH_MAX_LENGTH,
  CatalogSort,
  CatalogStatus,
} from '../constants/catalog.constants.js';
import { LOT_MAX_PRICE } from '../constants/lot-limits.js';
import type { CatalogSortType, CatalogStatusType } from '../types/type.js';

export class CatalogQueryDto {
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MaxLength(CATALOG_SEARCH_MAX_LENGTH)
  q?: string;

  @IsOptional()
  @Matches(/^[a-z0-9-]+$/)
  category?: string;

  @IsOptional()
  @IsIn(Object.values(CatalogStatus))
  status: CatalogStatusType = CatalogStatus.ACTIVE;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(LOT_MAX_PRICE)
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(LOT_MAX_PRICE)
  maxPrice?: number;

  @IsOptional()
  @IsIn(Object.values(CatalogSort))
  sort: CatalogSortType = CatalogSort.ENDING;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(CATALOG_MAX_LIMIT)
  limit: number = CATALOG_DEFAULT_LIMIT;
}

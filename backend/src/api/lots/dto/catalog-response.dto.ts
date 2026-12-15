import type { LotStatus } from '../../../generated/prisma/client.js';
import { LotCategoryDto } from './lot-response.dto.js';
import type { LotImageResponseDto } from '../../uploads/dto/lot-image-response.dto.js';

export class LotCardDto {
  id: number;
  title: string;
  status: LotStatus;
  startPrice: number | null;
  currentPrice: number | null;
  bidCount: number;
  startsAt: Date | null;
  endsAt: Date | null;
  category: LotCategoryDto | null;
  images: LotImageResponseDto[];
}

export class CatalogPageDto {
  items: LotCardDto[];
  nextCursor: string | null;
}

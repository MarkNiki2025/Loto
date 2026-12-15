import type { LotStatus } from '../../../generated/prisma/client.js';
import type { LotImageResponseDto } from '../../uploads/dto/lot-image-response.dto.js';

export class LotSellerDto {
  id: string;
  username: string;
}

export class LotCategoryDto {
  id: number;
  slug: string;
  nameUk: string;
  nameEn: string;
}

export class LotResponseDto {
  id: number;
  title: string;
  description: string;
  status: LotStatus;
  startPrice: number | null;
  minStep: number | null;
  currentPrice: number | null;
  bidCount: number;
  startsAt: Date | null;
  endsAt: Date | null;
  extensionCount: number;
  rejectReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  seller: LotSellerDto;
  category: LotCategoryDto | null;
  images: LotImageResponseDto[];
}

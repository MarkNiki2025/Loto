import { BidLotStateDto } from '../../bids/dto/bid-response.dto.js';

export class AutoBidDto {
  lotId: number;
  maxAmount: number;
  isActive: boolean;
  updatedAt: Date;
}

export class SetAutoBidResponseDto {
  autoBid: AutoBidDto;
  lot: BidLotStateDto;
}

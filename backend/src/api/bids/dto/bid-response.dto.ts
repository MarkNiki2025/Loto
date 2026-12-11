export class BidderDto {
  id: string;
  username: string;
}

export class BidDto {
  id: string;
  amount: number;
  isAuto: boolean;
  createdAt: Date;
  bidder: BidderDto;
}

export class BidLotStateDto {
  id: number;
  currentPrice: number | null;
  bidCount: number;
  endsAt: Date | null;
  extensionCount: number;
}

export class PlaceBidResponseDto {
  bid: BidDto;
  lot: BidLotStateDto;
}

export class BidsPageDto {
  items: BidDto[];
  nextCursor: number | null;
}

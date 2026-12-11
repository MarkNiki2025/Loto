import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiHeader } from '@nestjs/swagger';
import {
  CurrentUser,
  type AuthUser,
} from '../../../common/decorators/current-user.decorator.js';
import { Public } from '../../../common/decorators/public.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { BidsService } from '../bids.service.js';
import { IDEMPOTENCY_KEY_HEADER } from '../constants/bid.constants.js';
import { BidsPageDto, PlaceBidResponseDto } from '../dto/bid-response.dto.js';
import { BidsQueryDto } from '../dto/bids-query.dto.js';
import { PlaceBidDto } from '../dto/place-bid.dto.js';

@Controller('lots/:lotId/bids')
export class BidsController {
  constructor(private readonly bidsService: BidsService) {}

  @Roles(UserRole.BIDDER)
  @ApiHeader({
    name: IDEMPOTENCY_KEY_HEADER,
    required: true,
    description: 'Unique key per bid attempt, reused on retries',
  })
  @Post()
  async placeBid(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
    @Body() dto: PlaceBidDto,
    @Headers(IDEMPOTENCY_KEY_HEADER) idempotencyKey: string | undefined,
  ): Promise<PlaceBidResponseDto> {
    const { bid, lot } = await this.bidsService.placeBid(
      user.id,
      lotId,
      dto.amount,
      idempotencyKey,
    );
    return { bid, lot };
  }

  @Public()
  @Get()
  getBids(
    @Param('lotId', ParseIntPipe) lotId: number,
    @Query() query: BidsQueryDto,
  ): Promise<BidsPageDto> {
    return this.bidsService.getBids(lotId, query);
  }
}

import { Controller, Get, Query } from '@nestjs/common';
import {
  CurrentUser,
  type AuthUser,
} from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { BidsService } from '../bids.service.js';
import type { MyBidsPageDto } from '../dto/bid-response.dto.js';
import { MyBidsQueryDto } from '../dto/my-bids-query.dto.js';

@Controller('bids')
export class MyBidsController {
  constructor(private readonly bidsService: BidsService) {}

  @Roles(UserRole.BIDDER, UserRole.SELLER)
  @Get('mine')
  getMyBids(
    @CurrentUser() user: AuthUser,
    @Query() query: MyBidsQueryDto,
  ): Promise<MyBidsPageDto> {
    return this.bidsService.getMyBids(user.id, query);
  }
}

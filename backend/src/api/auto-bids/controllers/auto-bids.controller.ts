import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Put,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthUser,
} from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { AutoBidsService } from '../auto-bids.service.js';
import {
  AutoBidDto,
  SetAutoBidResponseDto,
} from '../dto/auto-bid-response.dto.js';
import { SetAutoBidDto } from '../dto/set-auto-bid.dto.js';

@Roles(UserRole.BIDDER)
@Controller('lots/:lotId/auto-bid')
export class AutoBidsController {
  constructor(private readonly autoBidsService: AutoBidsService) {}

  @Put()
  setAutoBid(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
    @Body() dto: SetAutoBidDto,
  ): Promise<SetAutoBidResponseDto> {
    return this.autoBidsService.setAutoBid(
      { userId: user.id, lotId },
      dto.maxAmount,
    );
  }

  @Get()
  getAutoBid(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
  ): Promise<AutoBidDto> {
    return this.autoBidsService.getAutoBid({ userId: user.id, lotId });
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  cancelAutoBid(
    @CurrentUser() user: AuthUser,
    @Param('lotId', ParseIntPipe) lotId: number,
  ): Promise<void> {
    return this.autoBidsService.cancelAutoBid({ userId: user.id, lotId });
  }
}

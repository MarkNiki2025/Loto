import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthUser,
} from '../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../generated/prisma/client.js';
import { LotResponseDto } from '../../lots/dto/lot-response.dto.js';
import { AdminService } from '../admin.service.js';
import { ModerationReasonDto } from '../dto/moderation-reason.dto.js';

@Roles(UserRole.ADMIN)
@Controller('admin/lots')
export class AdminLotsController {
  constructor(private readonly adminService: AdminService) {}

  @Get('moderation')
  getModerationQueue(): Promise<LotResponseDto[]> {
    return this.adminService.getModerationQueue();
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  approve(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<LotResponseDto> {
    return this.adminService.approveLot(admin.id, id);
  }

  @Post(':id/reject')
  @HttpCode(HttpStatus.OK)
  reject(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ModerationReasonDto,
  ): Promise<LotResponseDto> {
    return this.adminService.rejectLot(admin.id, id, dto.reason);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  cancel(
    @CurrentUser() admin: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ModerationReasonDto,
  ): Promise<LotResponseDto> {
    return this.adminService.cancelLot(admin.id, id, dto.reason);
  }
}

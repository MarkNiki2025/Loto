import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  CurrentUser,
  type AuthUser,
} from '../../../../common/decorators/current-user.decorator.js';
import {
  NotificationDto,
  NotificationsPageDto,
  ReadAllResultDto,
  UnreadCountDto,
} from '../dto/notification-response.dto.js';
import { NotificationsQueryDto } from '../dto/notifications-query.dto.js';
import { AppNotificationsService } from '../app-notifications.service.js';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: AppNotificationsService) {}

  @Get()
  list(
    @CurrentUser() user: AuthUser,
    @Query() query: NotificationsQueryDto,
  ): Promise<NotificationsPageDto> {
    return this.notificationsService.list(user.id, query);
  }

  @Get('unread-count')
  countUnread(@CurrentUser() user: AuthUser): Promise<UnreadCountDto> {
    return this.notificationsService.countUnread(user.id);
  }

  @Patch(':id/read')
  markRead(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ): Promise<NotificationDto> {
    return this.notificationsService.markRead(user.id, id);
  }

  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  markAllRead(@CurrentUser() user: AuthUser): Promise<ReadAllResultDto> {
    return this.notificationsService.markAllRead(user.id);
  }
}

import { Module } from '@nestjs/common';
import { LotsModule } from '../lots/lots.module.js';
import { WalletModule } from '../wallet/wallet.module.js';
import { AdminService } from './admin.service.js';
import { AdminEmailTemplatesController } from './controllers/admin-email-templates.controller.js';
import { AdminLotsController } from './controllers/admin-lots.controller.js';
import { AuctionSchedulerModule } from '../auction-scheduler/auction-scheduler.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { RealtimeModule } from '../realtime/realtime.module.js';

@Module({
  imports: [
    LotsModule,
    WalletModule,
    AuctionSchedulerModule,
    RealtimeModule,
    NotificationsModule,
  ],
  controllers: [AdminLotsController, AdminEmailTemplatesController],
  providers: [AdminService],
})
export class AdminModule {}

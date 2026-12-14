import { Module } from '@nestjs/common';
import { AuctionSchedulerModule } from '../auction-scheduler/auction-scheduler.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { RealtimeModule } from '../realtime/realtime.module.js';
import { WalletModule } from '../wallet/wallet.module.js';
import { BidsService } from './bids.service.js';
import { BidsController } from './controllers/bids.controller.js';
import { MyBidsController } from './controllers/my-bids.controller.js';

@Module({
  imports: [WalletModule, AuctionSchedulerModule, RealtimeModule, NotificationsModule],
  controllers: [BidsController, MyBidsController],
  providers: [BidsService],
  exports: [BidsService],
})
export class BidsModule {}

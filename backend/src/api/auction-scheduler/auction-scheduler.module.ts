import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { LotsModule } from '../lots/lots.module.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { RealtimeModule } from '../realtime/realtime.module.js';
import { WalletModule } from '../wallet/wallet.module.js';
import { AuctionSchedulerService } from './auction-scheduler.service.js';
import { AuctionProcessor } from './auction.processor.js';
import { AUCTION_QUEUE } from './constants/auction-queue.constants.js';

@Module({
  imports: [BullModule.registerQueue({ name: AUCTION_QUEUE }), LotsModule, WalletModule, RealtimeModule, NotificationsModule],
  providers: [AuctionSchedulerService, AuctionProcessor],
  exports: [AuctionSchedulerService],
})
export class AuctionSchedulerModule {}

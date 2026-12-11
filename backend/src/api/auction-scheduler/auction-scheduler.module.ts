import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { AuctionSchedulerService } from './auction-scheduler.service.js';
import { AUCTION_QUEUE } from './constants/auction-queue.constants.js';

@Module({
  imports: [BullModule.registerQueue({ name: AUCTION_QUEUE })],
  providers: [AuctionSchedulerService],
  exports: [AuctionSchedulerService],
})
export class AuctionSchedulerModule {}

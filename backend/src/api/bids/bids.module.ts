import { Module } from '@nestjs/common';
import { AuctionSchedulerModule } from '../auction-scheduler/auction-scheduler.module.js';
import { WalletModule } from '../wallet/wallet.module.js';
import { BidsService } from './bids.service.js';
import { BidsController } from './controllers/bids.controller.js';

@Module({
  imports: [WalletModule, AuctionSchedulerModule],
  controllers: [BidsController],
  providers: [BidsService],
  exports: [BidsService],
})
export class BidsModule {}

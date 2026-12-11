import { Module } from '@nestjs/common';
import { WalletModule } from '../wallet/wallet.module.js';
import { BidsService } from './bids.service.js';
import { BidsController } from './controllers/bids.controller.js';

@Module({
  imports: [WalletModule],
  controllers: [BidsController],
  providers: [BidsService],
  exports: [BidsService],
})
export class BidsModule {}

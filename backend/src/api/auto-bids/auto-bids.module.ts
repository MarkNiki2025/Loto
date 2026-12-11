import { Module } from '@nestjs/common';
import { BidsModule } from '../bids/bids.module.js';
import { AutoBidsService } from './auto-bids.service.js';
import { AutoBidsController } from './controllers/auto-bids.controller.js';

@Module({
  imports: [BidsModule],
  controllers: [AutoBidsController],
  providers: [AutoBidsService],
})
export class AutoBidsModule {}

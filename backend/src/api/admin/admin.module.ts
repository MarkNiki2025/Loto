import { Module } from '@nestjs/common';
import { LotsModule } from '../lots/lots.module.js';
import { WalletModule } from '../wallet/wallet.module.js';
import { AdminService } from './admin.service.js';
import { AdminLotsController } from './controllers/admin-lots.controller.js';

@Module({
  imports: [LotsModule, WalletModule],
  controllers: [AdminLotsController],
  providers: [AdminService],
})
export class AdminModule {}

import { Module } from '@nestjs/common';
import { LotsController } from './controllers/lots.controller.js';
import { LotsService } from './lots.service.js';
import { RealtimeModule } from '../realtime/realtime.module.js';

@Module({
  imports: [RealtimeModule],
  controllers: [LotsController],
  providers: [LotsService],
  exports: [LotsService],
})
export class LotsModule {}

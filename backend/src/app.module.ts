import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AdminModule } from './api/admin/admin.module.js';
import { AuthModule } from './api/auth/auth.module.js';
import { AutoBidsModule } from './api/auto-bids/auto-bids.module.js';
import { BidsModule } from './api/bids/bids.module.js';
import { CategoriesModule } from './api/categories/categories.module.js';
import { LotsModule } from './api/lots/lots.module.js';
import { NotificationsModule } from './api/notifications/notifications.module.js';
import { RealtimeModule } from './api/realtime/realtime.module.js';
import { UsersModule } from './api/users/users.module.js';
import { UploadsModule } from './api/uploads/uploads.module.js';
import { WalletModule } from './api/wallet/wallet.module.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './infra/database.module.js';
import { QueueModule } from './infra/queue.module.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

@Module({
  imports: [
    ObserveModule.forRoot({
      appKey: process.env.OBSERVE_APP_KEY ?? 'YOUR_APP_KEY',
      appSecret: process.env.OBSERVE_APP_SECRET ?? 'YOUR_APP_SECRET',
      serviceId: 'backend',
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    LotsModule,
    AdminModule,
    WalletModule,
    BidsModule,
    QueueModule,
    CategoriesModule,
    RealtimeModule,
    NotificationsModule,
    AutoBidsModule,
    UploadsModule,
  ],
  providers: [AppService],
})
export class AppModule {}

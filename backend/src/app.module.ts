import { Module } from '@nestjs/common';
import { createObserveModule } from '@nestjs/observe';
import { AdminModule } from './api/admin/admin.module.js';
import { AuthModule } from './api/auth/auth.module.js';
import { LotsModule } from './api/lots/lots.module.js';
import { UsersModule } from './api/users/users.module.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './infra/database.module.js';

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
  ],
  providers: [AppService],
})
export class AppModule {}

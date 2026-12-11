import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { redisConfig } from '../config/redis.config.js';

@Module({
  imports: [
    BullModule.forRootAsync({
      // конфіг читається під час запуску застосунку
      useFactory: () => ({
        connection: redisConfig(),
        defaultJobOptions: {
          attempts: 5, // якщо база впала 5 разів буде пробувати виконати задачу з черги
          backoff: { type: 'exponential', delay: 1000 }, // час між спробами
          removeOnComplete: 1000, // не більше 1000 задач
          removeOnFail: 5000,
        },
      }),
    }),
  ],
})
export class QueueModule {}

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import {
  AUCTION_QUEUE,
  AuctionJob,
} from './constants/auction-queue.constants.js';
import type { AuctionJobName, LotJobData } from './types/types.js';

@Injectable()
export class AuctionSchedulerService {
  constructor(
    @InjectQueue(AUCTION_QUEUE)
    private readonly queue: Queue<LotJobData, void, AuctionJobName>,
  ) {}

  scheduleStart(lotId: number, startsAt: Date): Promise<void> {
    return this.schedule(AuctionJob.START_LOT, lotId, startsAt);
  }

  scheduleClose(lotId: number, endsAt: Date): Promise<void> {
    return this.schedule(AuctionJob.CLOSE_LOT, lotId, endsAt);
  }

  private async schedule(
    name: AuctionJobName,
    lotId: number,
    runAt: Date,
  ): Promise<void> {
    await this.queue.add(
      name,
      { lotId },
      {
        jobId: `${name}-${lotId}-${runAt.getTime()}`,
        delay: Math.max(0, runAt.getTime() - Date.now()),
      },
    );
  }
}

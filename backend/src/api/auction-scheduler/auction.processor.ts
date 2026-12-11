import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { AuctionSchedulerService } from './auction-scheduler.service.js';
import { AUCTION_QUEUE, AuctionJob } from './constants/auction-queue.constants.js';
import type { AuctionJobData, AuctionJobName } from './types/types.js';

type AuctionJobType = Job<AuctionJobData, void, AuctionJobName>;

@Processor(AUCTION_QUEUE)
export class AuctionProcessor extends WorkerHost {
  private readonly logger = new Logger(AuctionProcessor.name);

  constructor(private readonly auctionScheduler: AuctionSchedulerService) {
    super();
  }

  async process(job: AuctionJobType): Promise<void> {
    switch (job.name) {
      case AuctionJob.START_LOT:
        return this.runLotJob(job, (lotId) => this.auctionScheduler.startLot(lotId));
      case AuctionJob.CLOSE_LOT:
        return this.runLotJob(job, (lotId) => this.auctionScheduler.closeLot(lotId));
      case AuctionJob.NOTIFY_ENDING:
        return this.runLotJob(job, async (lotId) => `notified=${await this.auctionScheduler.notifyEnding(lotId)}`);
      case AuctionJob.RECOVER_LOTS:
        return this.runRecovery();
    }
  }

  private async runLotJob(job: AuctionJobType, action: (lotId: number) => Promise<string>): Promise<void> {
    const lotId = this.readLotId(job);
    const outcome = await action(lotId);
    this.logger.log(`${job.name} lot=${lotId} attempt=${job.attemptsMade + 1} -> ${outcome}`);
  }

  private async runRecovery(): Promise<void> {
    const { started, closed, failed } = await this.auctionScheduler.recoverOverdueLots();

    if (started + closed + failed > 0) {
      this.logger.warn(`recover-lots -> started=${started} closed=${closed} failed=${failed}`);
    }
  }

  private readLotId(job: AuctionJobType): number {
    const { data } = job;

    if ('lotId' in data && typeof data.lotId === 'number') {
      return data.lotId;
    }

    throw new Error(`Job ${job.id} has no lotId`);
  }
}

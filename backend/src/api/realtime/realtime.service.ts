import { Injectable, Logger } from '@nestjs/common';
import type { Server } from 'socket.io';
import type { LotEvent } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import { PUBLIC_LOT_STATUSES } from '../lots/constants/lot-transitions.js';
import {
  CATCH_UP_LIMIT,
  lotRoom,
  RealtimeEvent,
  userRoom,
} from './constants/realtime.constants.js';
import type { CatchUp, LotEventMessage } from './types/types.js';

@Injectable()
export class RealtimeService {
  private readonly logger = new Logger(RealtimeService.name);
  private server: Server | null = null;

  constructor(private readonly prisma: PrismaService) {}

  attach(server: Server): void {
    this.server = server;
  }

  publishLotEvents(events: readonly LotEvent[]): void {
    if (!this.server) {
      return;
    }

    for (const event of events) {
      try {
        this.server
          .to(lotRoom(event.lotId))
          .emit(RealtimeEvent.LOT_EVENT, this.toMessage(event));
      } catch (error) {
        this.logger.error(
          `Failed to publish event=${event.id} lot=${event.lotId}`,
          error instanceof Error ? error.stack : String(error),
        );
      }
    }
  }

  emitToUser(userId: string, event: string, data: unknown): void {
    if (!this.server) {
      return;
    }

    try {
      this.server.to(userRoom(userId)).emit(event, data);
    } catch (error) {
      this.logger.error(
        `Failed to emit ${event} to user=${userId}`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }

  async isLotVisible(lotId: number): Promise<boolean> {
    const count = await this.prisma.lot.count({
      where: { id: lotId, status: { in: [...PUBLIC_LOT_STATUSES] } },
    });
    return count > 0;
  }

  async getCatchUp(lotId: number, lastEventId: number | null): Promise<CatchUp> {
    if (lastEventId === null) {
      return {
        events: [],
        latestEventId: await this.getLatestEventId(lotId),
        resync: false,
      };
    }

    const rows = await this.prisma.lotEvent.findMany({
      where: { lotId, id: { gt: lastEventId } },
      orderBy: { id: 'asc' },
      take: CATCH_UP_LIMIT + 1,
    });

    if (rows.length > CATCH_UP_LIMIT) {
      return {
        events: [],
        latestEventId: await this.getLatestEventId(lotId),
        resync: true,
      };
    }

    return {
      events: rows.map((row) => this.toMessage(row)),
      latestEventId: rows.at(-1)?.id ?? lastEventId,
      resync: false,
    };
  }

  private async getLatestEventId(lotId: number): Promise<number | null> {
    const latest = await this.prisma.lotEvent.findFirst({
      where: { lotId },
      orderBy: { id: 'desc' },
      select: { id: true },
    });
    return latest?.id ?? null;
  }

  private toMessage(event: LotEvent): LotEventMessage {
    return {
      eventId: event.id,
      lotId: event.lotId,
      type: event.type,
      payload: event.payload,
      createdAt: event.createdAt.toISOString(),
      serverTime: new Date().toISOString(),
    };
  }
}

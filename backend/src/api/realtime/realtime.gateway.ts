import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  type OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { ErrorCode } from '../../common/constants/error-codes.js';
import type { AccessTokenPayload } from '../../config/types/types.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';
import {
  lotRoom,
  RealtimeEvent,
  userRoom,
} from './constants/realtime.constants.js';
import { RealtimeService } from './realtime.service.js';
import type {
  JoinLotAck,
  JoinLotPayload,
  LeaveLotAck,
  LeaveLotPayload,
  SocketData,
  TimeSyncAck,
} from './types/types.js';

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
    credentials: true,
  },
})
export class RealtimeGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(RealtimeGateway.name);

  constructor(
    private readonly realtime: RealtimeService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  afterInit(server: Server): void {
    this.realtime.attach(server);
  }

  async handleConnection(client: Socket): Promise<void> {
    const data = client.data as SocketData;
    data.userId = null;

    const token = this.extractToken(client);
    if (!token) {
      return;
    }

    const userId = await this.authenticate(token);
    if (!userId) {
      client.emit(RealtimeEvent.AUTH_ERROR, {
        code: ErrorCode.AUTH_INVALID_ACCESS_TOKEN,
      });
      client.disconnect(true);
      return;
    }

    data.userId = userId;
    await client.join(userRoom(userId));
  }

  @SubscribeMessage(RealtimeEvent.LOT_JOIN)
  async joinLot(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: JoinLotPayload | undefined,
  ): Promise<JoinLotAck> {
    const lotId = this.toPositiveInt(body?.lotId);
    const lastEventId =
      body?.lastEventId === undefined || body.lastEventId === null
        ? null
        : this.toNonNegativeInt(body.lastEventId);

    if (lotId === null || lastEventId === undefined) {
      return { ok: false, code: ErrorCode.VALIDATION_FAILED };
    }

    if (!(await this.realtime.isLotVisible(lotId))) {
      return { ok: false, code: ErrorCode.LOT_NOT_FOUND };
    }

    await client.join(lotRoom(lotId));
    const catchUp = await this.realtime.getCatchUp(lotId, lastEventId);

    return { ok: true, serverTime: new Date().toISOString(), ...catchUp };
  }

  @SubscribeMessage(RealtimeEvent.LOT_LEAVE)
  async leaveLot(
    @ConnectedSocket() client: Socket,
    @MessageBody() body: LeaveLotPayload | undefined,
  ): Promise<LeaveLotAck> {
    const lotId = this.toPositiveInt(body?.lotId);

    if (lotId === null) {
      return { ok: false, code: ErrorCode.VALIDATION_FAILED };
    }

    await client.leave(lotRoom(lotId));
    return { ok: true };
  }

  @SubscribeMessage(RealtimeEvent.TIME_SYNC)
  syncTime(): TimeSyncAck {
    return { serverTime: new Date().toISOString() };
  }

  private extractToken(client: Socket): string | undefined {
    const authToken: unknown = client.handshake.auth?.token;
    if (typeof authToken === 'string' && authToken.length > 0) {
      return authToken;
    }

    const [type, token] =
      client.handshake.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private async authenticate(token: string): Promise<string | null> {
    try {
      const payload =
        await this.jwtService.verifyAsync<AccessTokenPayload>(token);
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, isBlocked: true },
      });
      return user && !user.isBlocked ? user.id : null;
    } catch (error) {
      this.logger.debug(
        `Socket authentication failed: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }

  private toPositiveInt(value: unknown): number | null {
    return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
      ? value
      : null;
  }

  private toNonNegativeInt(value: unknown): number | undefined {
    return typeof value === 'number' &&
      Number.isSafeInteger(value) &&
      value >= 0
      ? value
      : undefined;
  }
}

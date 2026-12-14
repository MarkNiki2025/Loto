import type { NotificationType, Prisma } from '../../../../generated/prisma/client.js';

export class NotificationDto {
  id: string;
  type: NotificationType;
  lotId: number | null;
  payload: Prisma.JsonValue;
  readAt: Date | null;
  createdAt: Date;
}

export class NotificationsPageDto {
  items: NotificationDto[];
  nextCursor: string | null;
}

export class UnreadCountDto {
  count: number;
}

export class ReadAllResultDto {
  updated: number;
}

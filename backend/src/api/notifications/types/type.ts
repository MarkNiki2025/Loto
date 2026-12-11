import type { NotificationType, Prisma } from '../../../generated/prisma/client.js';

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType;
  lotId: number | null;
  payload: Prisma.InputJsonObject;
}

import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationsService } from '../src/api/notifications/notifications.service.js';
import {
  SEND_NOTIFICATION_EMAIL_JOB,
} from '../src/api/notifications/email/types/types.js';
import { RealtimeEvent } from '../src/api/realtime/constants/realtime.constants.js';
import type { Notification } from '../src/generated/prisma/client.js';
import type { PrismaService } from '../src/infra/prisma/prisma.service.js';
import type { RealtimeService } from '../src/api/realtime/realtime.service.js';

const notification: Notification = {
  id: 'notification-id',
  userId: 'user-id',
  type: 'OUTBID',
  lotId: 24,
  payload: { lotTitle: 'Guitar' },
  readAt: null,
  createdAt: new Date('2026-12-14T16:00:00.000Z'),
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('notification email queueing', () => {
  it('queues an email when enabled while still delivering the realtime notification', async () => {
    vi.stubEnv('EMAIL_NOTIFICATIONS_ENABLED', 'true');
    vi.stubEnv('GMAIL_USER', 'livebid@example.com');
    vi.stubEnv('GMAIL_APP_PASSWORD', 'test-app-password');
    vi.stubEnv('APP_URL', 'https://auction.example');

    const add = vi.fn(async () => undefined);
    const emitToUser = vi.fn();
    const service = new NotificationsService(
      {} as PrismaService,
      { emitToUser } as unknown as RealtimeService,
      { add },
    );

    await service.deliver([notification]);

    expect(emitToUser).toHaveBeenCalledWith(
      notification.userId,
      RealtimeEvent.NOTIFICATION,
      expect.objectContaining({ id: notification.id }),
    );
    expect(add).toHaveBeenCalledWith(
      SEND_NOTIFICATION_EMAIL_JOB,
      { notificationId: notification.id },
      { jobId: `notification-email-${notification.id}` },
    );
  });

  it('keeps realtime delivery active and skips queueing when email is disabled', async () => {
    vi.stubEnv('EMAIL_NOTIFICATIONS_ENABLED', 'false');

    const add = vi.fn(async () => undefined);
    const emitToUser = vi.fn();
    const service = new NotificationsService(
      {} as PrismaService,
      { emitToUser } as unknown as RealtimeService,
      { add },
    );

    await service.deliver([notification]);

    expect(emitToUser).toHaveBeenCalledOnce();
    expect(add).not.toHaveBeenCalled();
  });
});

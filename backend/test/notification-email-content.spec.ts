import { describe, expect, it } from 'vitest';
import {
  Locale,
  NotificationType,
  type Notification,
} from '../src/generated/prisma/client.js';
import { buildNotificationEmail } from '../src/api/notifications/email/notification-email-content.js';

const appUrl = new URL('https://auction.example');

const examples = [
  {
    type: NotificationType.OUTBID,
    payload: { lotTitle: 'Guitar', amount: 1100, byUsername: 'Rival' },
    ukSubject: 'Вашу ставку перебили',
    enSubject: "You've been outbid",
  },
  {
    type: NotificationType.WON,
    payload: { lotTitle: 'Guitar', amount: 1100 },
    ukSubject: 'Ви виграли лот',
    enSubject: 'You won a lot',
  },
  {
    type: NotificationType.LOT_ENDING,
    payload: { lotTitle: 'Guitar', endsAt: '2026-12-14T16:00:00.000Z' },
    ukSubject: 'Аукціон скоро завершиться',
    enSubject: 'Auction ending soon',
  },
  {
    type: NotificationType.LOT_SOLD,
    payload: { lotTitle: 'Guitar', amount: 1100, winnerUsername: 'Winner' },
    ukSubject: 'Ваш лот продано',
    enSubject: 'Your lot was sold',
  },
  {
    type: NotificationType.LOT_APPROVED,
    payload: { lotTitle: 'Guitar' },
    ukSubject: 'Ваш лот схвалено',
    enSubject: 'Your lot was approved',
  },
  {
    type: NotificationType.LOT_REJECTED,
    payload: { lotTitle: 'Guitar', reason: 'Missing details' },
    ukSubject: 'Ваш лот відхилено',
    enSubject: 'Your lot was rejected',
  },
] satisfies Array<{
  type: NotificationType;
  payload: Notification['payload'];
  ukSubject: string;
  enSubject: string;
}>;

describe('notification email content', () => {
  it.each(examples)(
    'localizes $type messages',
    ({ type, payload, ukSubject, enSubject }) => {
      const notification = { type, payload, lotId: 24 };

      expect(buildNotificationEmail(notification, Locale.uk, appUrl).subject).toBe(
        ukSubject,
      );
      expect(buildNotificationEmail(notification, Locale.en, appUrl).subject).toBe(
        enSubject,
      );
    },
  );

  it('links to public lots and includes the localized auto-bid stop reason', () => {
    const email = buildNotificationEmail(
      {
        type: NotificationType.OUTBID,
        lotId: 24,
        payload: {
          lotTitle: 'Guitar',
          amount: 1100,
          byUsername: 'Rival',
          autoBidExhausted: true,
          reason: 'INSUFFICIENT_FUNDS',
        },
      },
      Locale.uk,
      appUrl,
    );

    expect(email.text).toContain('https://auction.example/uk/lots/24');
    expect(email.text).toContain('Автоставку зупинено через недостатній баланс.');
  });

  it('does not link rejected drafts and includes the moderation reason', () => {
    const email = buildNotificationEmail(
      {
        type: NotificationType.LOT_REJECTED,
        lotId: 24,
        payload: { lotTitle: 'Guitar', reason: 'Missing details' },
      },
      Locale.en,
      appUrl,
    );

    expect(email.text).toContain('Reason: Missing details');
    expect(email.text).not.toContain('/lots/24');
  });
});

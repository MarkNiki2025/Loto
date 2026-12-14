import { describe, expect, it } from 'vitest';
import {
  Locale,
  NotificationType,
  type Notification,
} from '../src/generated/prisma/client.js';
import { buildNotificationEmail } from '../src/api/notifications/email/notification-email-content.js';
import { DEFAULT_EMAIL_BRANDING } from '../src/api/notifications/email/notification-email-defaults.js';
import type { EmailTemplateDraft } from '../src/api/notifications/email/notification-email-template.types.js';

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

      expect(
        buildNotificationEmail(notification, Locale.uk, appUrl).subject,
      ).toBe(ukSubject);
      expect(
        buildNotificationEmail(notification, Locale.en, appUrl).subject,
      ).toBe(enSubject);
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
    expect(email.text).toContain(
      'Автоставку зупинено через недостатній баланс.',
    );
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

  it('renders custom rich-text templates as escaped HTML with a plain-text fallback', () => {
    const title = '<img src=x onerror=alert(1)>';
    const template: EmailTemplateDraft = {
      notificationType: NotificationType.OUTBID,
      locale: Locale.en,
      subject: 'Auction update',
      body: {
        type: 'doc',
        content: [
          {
            type: 'paragraph',
            content: [
              { type: 'text', text: 'Current lot: ' },
              { type: 'text', text: '{{lotTitle}}', marks: [{ type: 'bold' }] },
            ],
          },
        ],
      },
      ctaLabel: 'Open lot',
    };

    const email = buildNotificationEmail(
      {
        type: NotificationType.OUTBID,
        lotId: 24,
        payload: { lotTitle: title, amount: 1100, byUsername: 'Rival' },
      },
      Locale.en,
      appUrl,
      template,
      {
        ...DEFAULT_EMAIL_BRANDING,
        primaryColor: '#123456',
        buttonColor: '#654321',
        footerTextEn: 'Auction updates',
      },
    );

    expect(email.subject).toBe('Auction update');
    expect(email.text).toContain(title);
    expect(email.html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(email.html).not.toContain('<img src=x');
    expect(email.html).toContain(
      '<strong>&lt;img src=x onerror=alert(1)&gt;</strong>',
    );
    expect(email.html).toContain('background:#123456');
    expect(email.html).toContain('background:#654321');
    expect(email.html).toContain('https://auction.example/en/lots/24');
    expect(email.html).toContain('Auction updates');
  });
});

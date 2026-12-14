import {
  Locale,
  NotificationType,
  type Notification,
  type Prisma,
} from '../../../generated/prisma/client.js';

export interface NotificationEmailContent {
  subject: string;
  text: string;
}

function getPayloadValue(
  payload: Prisma.JsonValue,
  key: string,
): Prisma.JsonValue | undefined {
  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    return undefined;
  }

  return payload[key];
}

function getPayloadString(
  payload: Prisma.JsonValue,
  key: string,
  fallback: string,
): string {
  const value = getPayloadValue(payload, key);
  return typeof value === 'string' ? value : fallback;
}

function getPayloadNumber(payload: Prisma.JsonValue, key: string): number | null {
  const value = getPayloadValue(payload, key);
  return typeof value === 'number' ? value : null;
}

function getPayloadBoolean(payload: Prisma.JsonValue, key: string): boolean {
  return getPayloadValue(payload, key) === true;
}

function formatAmount(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === Locale.uk ? 'uk-UA' : 'en-US', {
    style: 'currency',
    currency: 'UAH',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatDate(value: string, locale: Locale): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat(locale === Locale.uk ? 'uk-UA' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function buildNotificationEmail(
  notification: Pick<Notification, 'type' | 'lotId' | 'payload'>,
  locale: Locale,
  appUrl: URL,
): NotificationEmailContent {
  const isUkrainian = locale === Locale.uk;
  const payload = notification.payload;
  const lotTitle = getPayloadString(
    payload,
    'lotTitle',
    isUkrainian ? 'лот' : 'a lot',
  );
  const amountValue = getPayloadNumber(payload, 'amount');
  const amount = amountValue === null ? null : formatAmount(amountValue, locale);
  let subject: string;
  let message: string;
  let extra: string | null = null;

  switch (notification.type) {
    case NotificationType.OUTBID: {
      subject = isUkrainian ? 'Вашу ставку перебили' : "You've been outbid";
      const byUsername = getPayloadString(
        payload,
        'byUsername',
        isUkrainian ? 'інший учасник' : 'another bidder',
      );
      message = isUkrainian
        ? `Вашу ставку на лот «${lotTitle}» перебив користувач ${byUsername}${amount ? `. Поточна ціна — ${amount}` : ''}.`
        : `Your bid on “${lotTitle}” was outbid by ${byUsername}${amount ? `. The current price is ${amount}` : ''}.`;

      if (getPayloadBoolean(payload, 'autoBidExhausted')) {
        const reason = getPayloadString(payload, 'reason', '');
        extra =
          isUkrainian
            ? reason === 'INSUFFICIENT_FUNDS'
              ? 'Автоставку зупинено через недостатній баланс.'
              : 'Автоставку зупинено, оскільки її ліміт перебито.'
            : reason === 'INSUFFICIENT_FUNDS'
              ? 'Auto-bidding stopped because the available balance was insufficient.'
              : 'Auto-bidding stopped because its limit was exceeded.';
      }
      break;
    }
    case NotificationType.WON:
      subject = isUkrainian ? 'Ви виграли лот' : 'You won a lot';
      message = isUkrainian
        ? `Вітаємо! Ви виграли лот «${lotTitle}»${amount ? ` за ${amount}` : ''}.`
        : `Congratulations! You won “${lotTitle}”${amount ? ` for ${amount}` : ''}.`;
      break;
    case NotificationType.LOT_ENDING: {
      subject = isUkrainian ? 'Аукціон скоро завершиться' : 'Auction ending soon';
      const endsAt = getPayloadString(payload, 'endsAt', '');
      const endingText = endsAt
        ? isUkrainian
          ? ` Час завершення: ${formatDate(endsAt, locale)}.`
          : ` Ending at: ${formatDate(endsAt, locale)}.`
        : '';
      message = isUkrainian
        ? `Аукціон лота «${lotTitle}» скоро завершиться.${endingText}`
        : `The auction for “${lotTitle}” is ending soon.${endingText}`;
      break;
    }
    case NotificationType.LOT_SOLD: {
      subject = isUkrainian ? 'Ваш лот продано' : 'Your lot was sold';
      const winner = getPayloadString(
        payload,
        'winnerUsername',
        isUkrainian ? 'покупець' : 'the buyer',
      );
      message = isUkrainian
        ? `Лот «${lotTitle}» продано${amount ? ` за ${amount}` : ''}. Переможець — ${winner}.`
        : `“${lotTitle}” was sold${amount ? ` for ${amount}` : ''}. The winner is ${winner}.`;
      break;
    }
    case NotificationType.LOT_APPROVED:
      subject = isUkrainian ? 'Ваш лот схвалено' : 'Your lot was approved';
      message = isUkrainian
        ? `Ваш лот «${lotTitle}» схвалено.`
        : `Your lot “${lotTitle}” was approved.`;
      break;
    case NotificationType.LOT_REJECTED: {
      subject = isUkrainian ? 'Ваш лот відхилено' : 'Your lot was rejected';
      const reason = getPayloadString(
        payload,
        'reason',
        isUkrainian ? 'Причина не вказана.' : 'No reason was provided.',
      );
      message = isUkrainian
        ? `Ваш лот «${lotTitle}» відхилено. Причина: ${reason}`
        : `Your lot “${lotTitle}” was rejected. Reason: ${reason}`;
      break;
    }
    default:
      throw new Error(
        `Unsupported notification type=${String(notification.type)}`,
      );
  }

  const link =
    notification.lotId !== null &&
    notification.type !== NotificationType.LOT_REJECTED
      ? new URL(`/${locale}/lots/${notification.lotId}`, appUrl).toString()
      : null;

  return {
    subject,
    text: [
      message,
      extra,
      link
        ? `${isUkrainian ? 'Переглянути лот' : 'View lot'}: ${link}`
        : null,
      'LiveBid',
    ]
      .filter((line): line is string => line !== null)
      .join('\n\n'),
  };
}

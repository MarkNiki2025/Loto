import {
  Locale,
  NotificationType,
  type Notification,
  type Prisma,
} from '../../../generated/prisma/client.js';
import {
  DEFAULT_EMAIL_BRANDING,
  getDefaultEmailTemplate,
} from './notification-email-defaults.js';
import {
  isSafeColor,
  renderEmailDocument,
  renderEmailHtml,
} from './notification-email-template-renderer.js';
import type {
  EmailBranding,
  EmailTemplateDraft,
  NotificationEmailPreview,
} from './types/notification-email-template.types.js';

export type NotificationEmailContent = NotificationEmailPreview;

function getPayloadValue(
  payload: Prisma.JsonValue,
  key: string,
): Prisma.JsonValue | undefined {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    Array.isArray(payload)
  ) {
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

function getPayloadNumber(
  payload: Prisma.JsonValue,
  key: string,
): number | null {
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
  template: EmailTemplateDraft = getDefaultEmailTemplate(
    notification.type,
    locale,
  ),
  branding: EmailBranding = DEFAULT_EMAIL_BRANDING,
): NotificationEmailContent {
  const isUkrainian = locale === Locale.uk;
  const payload = notification.payload;
  const lotTitle = getPayloadString(
    payload,
    'lotTitle',
    isUkrainian ? 'лот' : 'a lot',
  );
  const amountValue = getPayloadNumber(payload, 'amount');
  const amount =
    amountValue === null ? null : formatAmount(amountValue, locale);
  const currentPriceSentence = amount
    ? isUkrainian
      ? ` Поточна ціна — ${amount}.`
      : ` The current price is ${amount}.`
    : '';
  let autoBidMessage = '';
  let amountPhrase = '';
  let endingTimeSentence = '';

  switch (notification.type) {
    case NotificationType.OUTBID: {
      if (getPayloadBoolean(payload, 'autoBidExhausted')) {
        const reason = getPayloadString(payload, 'reason', '');
        autoBidMessage = isUkrainian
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
      amountPhrase = amount
        ? isUkrainian
          ? ` за ${amount}`
          : ` for ${amount}`
        : '';
      break;
    case NotificationType.LOT_ENDING: {
      const endsAt = getPayloadString(payload, 'endsAt', '');
      endingTimeSentence = endsAt
        ? isUkrainian
          ? ` Час завершення: ${formatDate(endsAt, locale)}.`
          : ` Ending at: ${formatDate(endsAt, locale)}.`
        : '';
      break;
    }
    case NotificationType.LOT_SOLD: {
      amountPhrase = amount
        ? isUkrainian
          ? ` за ${amount}`
          : ` for ${amount}`
        : '';
      break;
    }
    case NotificationType.LOT_APPROVED:
      break;
    case NotificationType.LOT_REJECTED:
      break;
    default:
      throw new Error(
        `Unsupported notification type=${String(notification.type)}`,
      );
  }

  const byUsername = getPayloadString(
    payload,
    'byUsername',
    isUkrainian ? 'інший учасник' : 'another bidder',
  );
  const winnerUsername = getPayloadString(
    payload,
    'winnerUsername',
    isUkrainian ? 'покупець' : 'the buyer',
  );
  const reason = getPayloadString(
    payload,
    'reason',
    isUkrainian ? 'Причина не вказана.' : 'No reason was provided.',
  );
  const variables: Record<string, string> = {
    lotTitle,
    amount: amount ?? '',
    byUsername,
    winnerUsername,
    reason,
    currentPriceSentence,
    autoBidMessage,
    amountPhrase,
    endingTimeSentence,
    endsAt: getPayloadString(payload, 'endsAt', ''),
  };
  if (!isSafeColor(branding.primaryColor) || !isSafeColor(branding.buttonColor)) {
    throw new Error('Email branding contains an invalid color');
  }
  const safeBranding = branding;
  const renderedBody = renderEmailDocument(
    template.body,
    variables,
    safeBranding.primaryColor,
  );
  const subject = template.subject
    .replace(
      /\{\{([A-Za-z][A-Za-z0-9_]*)\}\}/g,
      (_match, name: string) => variables[name] ?? '',
    )
    .replace(/[\r\n]+/g, ' ');
  const link =
    notification.lotId !== null &&
    notification.type !== NotificationType.LOT_REJECTED
      ? new URL(`/${locale}/lots/${notification.lotId}`, appUrl).toString()
      : null;
  const ctaLabel = template.ctaLabel?.trim() || null;
  const footerText =
    locale === Locale.uk
      ? safeBranding.footerTextUk
      : safeBranding.footerTextEn;
  const text = [
    renderedBody.text,
    ctaLabel && link ? `${ctaLabel}: ${link}` : null,
    footerText,
  ]
    .filter((line): line is string => Boolean(line))
    .join('\n\n');

  return {
    subject,
    text,
    html: renderEmailHtml({
      locale,
      bodyHtml: renderedBody.html,
      subject,
      ctaLabel,
      ctaUrl: link,
      branding: safeBranding,
      footerText,
    }),
  };
}

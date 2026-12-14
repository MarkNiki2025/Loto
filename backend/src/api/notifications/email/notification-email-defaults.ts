import { Locale, NotificationType } from '../../../generated/prisma/client.js';
import type {
  EmailBranding,
  EmailTemplateDraft,
  EmailTemplateDocument,
} from './types/notification-email-template.types.js';

const text = (value: string) => ({ type: 'text', text: value });
const paragraph = (...content: ReturnType<typeof text>[]) => ({
  type: 'paragraph',
  content,
});
const doc = (
  ...content: ReturnType<typeof paragraph>[]
): EmailTemplateDocument => ({
  type: 'doc',
  content,
});

export const DEFAULT_EMAIL_BRANDING: EmailBranding = {
  primaryColor: '#805b18',
  buttonColor: '#805b18',
  footerTextUk: 'LiveBid — онлайн-аукціони',
  footerTextEn: 'LiveBid — online auctions',
};

const defaultCta = {
  [Locale.uk]: 'Переглянути лот',
  [Locale.en]: 'View lot',
};

const defaults: Record<NotificationType, Record<Locale, EmailTemplateDraft>> = {
  [NotificationType.OUTBID]: {
    [Locale.uk]: {
      notificationType: NotificationType.OUTBID,
      locale: Locale.uk,
      subject: 'Вашу ставку перебили',
      body: doc(
        paragraph(
          text(
            'Вашу ставку на лот «{{lotTitle}}» перебив користувач {{byUsername}}.{{currentPriceSentence}}',
          ),
        ),
        paragraph(text('{{autoBidMessage}}')),
      ),
      ctaLabel: defaultCta[Locale.uk],
    },
    [Locale.en]: {
      notificationType: NotificationType.OUTBID,
      locale: Locale.en,
      subject: "You've been outbid",
      body: doc(
        paragraph(
          text(
            'Your bid on “{{lotTitle}}” was outbid by {{byUsername}}.{{currentPriceSentence}}',
          ),
        ),
        paragraph(text('{{autoBidMessage}}')),
      ),
      ctaLabel: defaultCta[Locale.en],
    },
  },
  [NotificationType.WON]: {
    [Locale.uk]: {
      notificationType: NotificationType.WON,
      locale: Locale.uk,
      subject: 'Ви виграли лот',
      body: doc(
        paragraph(
          text('Вітаємо! Ви виграли лот «{{lotTitle}}»{{amountPhrase}}.'),
        ),
      ),
      ctaLabel: defaultCta[Locale.uk],
    },
    [Locale.en]: {
      notificationType: NotificationType.WON,
      locale: Locale.en,
      subject: 'You won a lot',
      body: doc(
        paragraph(
          text('Congratulations! You won “{{lotTitle}}”{{amountPhrase}}.'),
        ),
      ),
      ctaLabel: defaultCta[Locale.en],
    },
  },
  [NotificationType.LOT_ENDING]: {
    [Locale.uk]: {
      notificationType: NotificationType.LOT_ENDING,
      locale: Locale.uk,
      subject: 'Аукціон скоро завершиться',
      body: doc(
        paragraph(
          text(
            'Аукціон лота «{{lotTitle}}» скоро завершиться.{{endingTimeSentence}}',
          ),
        ),
      ),
      ctaLabel: defaultCta[Locale.uk],
    },
    [Locale.en]: {
      notificationType: NotificationType.LOT_ENDING,
      locale: Locale.en,
      subject: 'Auction ending soon',
      body: doc(
        paragraph(
          text(
            'The auction for “{{lotTitle}}” is ending soon.{{endingTimeSentence}}',
          ),
        ),
      ),
      ctaLabel: defaultCta[Locale.en],
    },
  },
  [NotificationType.LOT_SOLD]: {
    [Locale.uk]: {
      notificationType: NotificationType.LOT_SOLD,
      locale: Locale.uk,
      subject: 'Ваш лот продано',
      body: doc(
        paragraph(
          text(
            'Лот «{{lotTitle}}» продано{{amountPhrase}}. Переможець — {{winnerUsername}}.',
          ),
        ),
      ),
      ctaLabel: defaultCta[Locale.uk],
    },
    [Locale.en]: {
      notificationType: NotificationType.LOT_SOLD,
      locale: Locale.en,
      subject: 'Your lot was sold',
      body: doc(
        paragraph(
          text(
            '“{{lotTitle}}” was sold{{amountPhrase}}. The winner is {{winnerUsername}}.',
          ),
        ),
      ),
      ctaLabel: defaultCta[Locale.en],
    },
  },
  [NotificationType.LOT_APPROVED]: {
    [Locale.uk]: {
      notificationType: NotificationType.LOT_APPROVED,
      locale: Locale.uk,
      subject: 'Ваш лот схвалено',
      body: doc(paragraph(text('Ваш лот «{{lotTitle}}» схвалено.'))),
      ctaLabel: defaultCta[Locale.uk],
    },
    [Locale.en]: {
      notificationType: NotificationType.LOT_APPROVED,
      locale: Locale.en,
      subject: 'Your lot was approved',
      body: doc(paragraph(text('Your lot “{{lotTitle}}” was approved.'))),
      ctaLabel: defaultCta[Locale.en],
    },
  },
  [NotificationType.LOT_REJECTED]: {
    [Locale.uk]: {
      notificationType: NotificationType.LOT_REJECTED,
      locale: Locale.uk,
      subject: 'Ваш лот відхилено',
      body: doc(
        paragraph(
          text('Ваш лот «{{lotTitle}}» відхилено. Причина: {{reason}}'),
        ),
      ),
      ctaLabel: null,
    },
    [Locale.en]: {
      notificationType: NotificationType.LOT_REJECTED,
      locale: Locale.en,
      subject: 'Your lot was rejected',
      body: doc(
        paragraph(
          text('Your lot “{{lotTitle}}” was rejected. Reason: {{reason}}'),
        ),
      ),
      ctaLabel: null,
    },
  },
};

export const EMAIL_TEMPLATE_VARIABLES: Record<
  NotificationType,
  Record<Locale, Array<{ name: string; label: string; example: string }>>
> = {
  [NotificationType.OUTBID]: {
    [Locale.uk]: [
      { name: 'lotTitle', label: 'Назва лота', example: 'Omega Speedmaster' },
      { name: 'byUsername', label: 'Ім’я нового лідера', example: 'Iryna' },
      { name: 'amount', label: 'Поточна ціна', example: '45 000 ₴' },
      {
        name: 'currentPriceSentence',
        label: 'Речення з поточною ціною (за наявності)',
        example: ' Поточна ціна — 45 000 ₴.',
      },
      {
        name: 'autoBidMessage',
        label: 'Повідомлення про зупинку автоставки (якщо є)',
        example: 'Автоставку зупинено через недостатній баланс.',
      },
    ],
    [Locale.en]: [
      { name: 'lotTitle', label: 'Lot title', example: 'Omega Speedmaster' },
      { name: 'byUsername', label: 'New leading bidder', example: 'Iryna' },
      { name: 'amount', label: 'Current price', example: 'UAH 45,000' },
      {
        name: 'currentPriceSentence',
        label: 'Current-price sentence, when available',
        example: ' The current price is UAH 45,000.',
      },
      {
        name: 'autoBidMessage',
        label: 'Auto-bid stopped message, when available',
        example:
          'Auto-bidding stopped because the available balance was insufficient.',
      },
    ],
  },
  [NotificationType.WON]: {
    [Locale.uk]: [
      { name: 'lotTitle', label: 'Назва лота', example: 'Omega Speedmaster' },
      { name: 'amount', label: 'Сума виграшу', example: '45 000 ₴' },
      {
        name: 'amountPhrase',
        label: 'Фраза із сумою, якщо є',
        example: ' за 45 000 ₴',
      },
    ],
    [Locale.en]: [
      { name: 'lotTitle', label: 'Lot title', example: 'Omega Speedmaster' },
      { name: 'amount', label: 'Winning amount', example: 'UAH 45,000' },
      {
        name: 'amountPhrase',
        label: 'Amount phrase, when available',
        example: ' for UAH 45,000',
      },
    ],
  },
  [NotificationType.LOT_ENDING]: {
    [Locale.uk]: [
      { name: 'lotTitle', label: 'Назва лота', example: 'Omega Speedmaster' },
      {
        name: 'endsAt',
        label: 'Час завершення',
        example: '14 груд. 2026 р., 18:30',
      },
      {
        name: 'endingTimeSentence',
        label: 'Речення з часом завершення, якщо він є',
        example: ' Час завершення: 14 груд. 2026 р., 18:30.',
      },
    ],
    [Locale.en]: [
      { name: 'lotTitle', label: 'Lot title', example: 'Omega Speedmaster' },
      { name: 'endsAt', label: 'End time', example: 'Dec 14, 2026, 6:30 PM' },
      {
        name: 'endingTimeSentence',
        label: 'Ending-time sentence, when available',
        example: ' Ending at: Dec 14, 2026, 6:30 PM.',
      },
    ],
  },
  [NotificationType.LOT_SOLD]: {
    [Locale.uk]: [
      { name: 'lotTitle', label: 'Назва лота', example: 'Omega Speedmaster' },
      { name: 'amount', label: 'Ціна продажу', example: '45 000 ₴' },
      {
        name: 'amountPhrase',
        label: 'Фраза із ціною, якщо є',
        example: ' за 45 000 ₴',
      },
      { name: 'winnerUsername', label: 'Ім’я переможця', example: 'Iryna' },
    ],
    [Locale.en]: [
      { name: 'lotTitle', label: 'Lot title', example: 'Omega Speedmaster' },
      { name: 'amount', label: 'Sale amount', example: 'UAH 45,000' },
      {
        name: 'amountPhrase',
        label: 'Amount phrase, when available',
        example: ' for UAH 45,000',
      },
      { name: 'winnerUsername', label: 'Winner name', example: 'Iryna' },
    ],
  },
  [NotificationType.LOT_APPROVED]: {
    [Locale.uk]: [
      { name: 'lotTitle', label: 'Назва лота', example: 'Omega Speedmaster' },
    ],
    [Locale.en]: [
      { name: 'lotTitle', label: 'Lot title', example: 'Omega Speedmaster' },
    ],
  },
  [NotificationType.LOT_REJECTED]: {
    [Locale.uk]: [
      { name: 'lotTitle', label: 'Назва лота', example: 'Omega Speedmaster' },
      { name: 'reason', label: 'Причина відхилення', example: 'Немає опису' },
    ],
    [Locale.en]: [
      { name: 'lotTitle', label: 'Lot title', example: 'Omega Speedmaster' },
      {
        name: 'reason',
        label: 'Rejection reason',
        example: 'Description is missing',
      },
    ],
  },
};

export function getDefaultEmailTemplate(
  notificationType: NotificationType,
  locale: Locale,
): EmailTemplateDraft {
  return structuredClone(defaults[notificationType][locale]);
}

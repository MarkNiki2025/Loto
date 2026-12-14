export type NotificationEmailConfig =
  | { enabled: false }
  | {
      enabled: true;
      gmailUser: string;
      gmailAppPassword: string;
      appUrl: URL;
    };

export function getNotificationEmailConfig(): NotificationEmailConfig {
  const enabled = process.env.EMAIL_NOTIFICATIONS_ENABLED ?? 'false';

  if (enabled === 'false') {
    return { enabled: false };
  }

  if (enabled !== 'true') {
    throw new Error('EMAIL_NOTIFICATIONS_ENABLED must be "true" or "false"');
  }

  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailAppPassword = process.env.GMAIL_APP_PASSWORD?.trim();
  const appUrlValue = process.env.APP_URL?.trim();

  if (!gmailUser || !gmailAppPassword || !appUrlValue) {
    throw new Error(
      'GMAIL_USER, GMAIL_APP_PASSWORD, and APP_URL are required when email notifications are enabled',
    );
  }

  let appUrl: URL;
  try {
    appUrl = new URL(appUrlValue);
  } catch {
    throw new Error('APP_URL must be an absolute URL');
  }

  if (appUrl.protocol !== 'http:' && appUrl.protocol !== 'https:') {
    throw new Error('APP_URL must use HTTP or HTTPS');
  }

  if (!gmailUser.includes('@')) {
    throw new Error('GMAIL_USER must be a Gmail address');
  }

  return { enabled: true, gmailUser, gmailAppPassword, appUrl };
}

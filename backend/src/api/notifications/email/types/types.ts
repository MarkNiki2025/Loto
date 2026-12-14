export const NOTIFICATION_EMAIL_QUEUE = 'notification-email';
export const SEND_NOTIFICATION_EMAIL_JOB = 'send-notification-email';

export interface NotificationEmailJobData {
  notificationId: string;
}

export interface NotificationEmailQueue {
  add(
    name: string,
    data: NotificationEmailJobData,
    options: { jobId: string },
  ): Promise<unknown>;
}

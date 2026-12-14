export type UnreadCount = {
  count: number;
};

export const NOTIFICATION_TYPES = [
  "OUTBID",
  "WON",
  "LOT_ENDING",
  "LOT_SOLD",
  "LOT_APPROVED",
  "LOT_REJECTED",
] as const;

export type NotificationType = (typeof NOTIFICATION_TYPES)[number];

export type NotificationItem = {
  id: string;
  type: NotificationType;
  lotId: number | null;
  payload: Record<string, unknown>;
  readAt: string | null;
  createdAt: string;
};

export type NotificationsPage = {
  items: NotificationItem[];
  nextCursor: string | null;
};

export type NotificationsFilter = "all" | "unread";

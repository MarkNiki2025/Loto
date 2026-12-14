import { request } from "@/shared/api";
import type { NotificationItem, NotificationsPage } from "../types/type";

export const NOTIFICATIONS_PAGE_SIZE = 20;

export function fetchNotifications(
  unreadOnly: boolean,
  cursor: string | null,
  signal?: AbortSignal,
): Promise<NotificationsPage> {
  const params = new URLSearchParams({
    limit: String(NOTIFICATIONS_PAGE_SIZE),
    unreadOnly: String(unreadOnly),
  });
  if (cursor) params.set("cursor", cursor);

  return request<NotificationsPage>(`/notifications?${params}`, { signal });
}

export function markNotificationRead(id: string): Promise<NotificationItem> {
  return request<NotificationItem>(`/notifications/${id}/read`, { method: "PATCH" });
}

export function markAllNotificationsRead(): Promise<{ updated: number }> {
  return request<{ updated: number }>("/notifications/read-all", { method: "POST" });
}

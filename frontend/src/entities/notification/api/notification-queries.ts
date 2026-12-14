"use client";

import { infiniteQueryOptions, useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/entities/user";
import { request } from "@/shared/api";
import type { NotificationsFilter, UnreadCount } from "../types/type";
import { fetchNotifications } from "./notification-api";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (userId: string, filter: NotificationsFilter) =>
    [...notificationKeys.all, "list", userId, filter] as const,
  unreadCount: (userId: string) => [...notificationKeys.all, "unread-count", userId] as const,
};

export const notificationsQueryOptions = (userId: string, filter: NotificationsFilter) =>
  infiniteQueryOptions({
    queryKey: notificationKeys.list(userId, filter),
    queryFn: ({ pageParam, signal }) =>
      fetchNotifications(filter === "unread", pageParam, signal),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: !!userId,
  });

export function useUnreadCountQuery() {
  const user = useCurrentUser();

  return useQuery({
    queryKey: notificationKeys.unreadCount(user?.id ?? ""),
    queryFn: ({ signal }) =>
      request<UnreadCount>("/notifications/unread-count", { signal }),
    select: (data) => data.count,
    enabled: !!user,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
}

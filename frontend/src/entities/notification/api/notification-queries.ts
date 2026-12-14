"use client";

import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/entities/user";
import { request } from "@/shared/api";
import type { UnreadCount } from "../types/type";

export const notificationKeys = {
  all: ["notifications"] as const,
  unreadCount: (userId: string) => [...notificationKeys.all, "unread-count", userId] as const,
};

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

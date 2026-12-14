"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useCurrentUser } from "@/entities/user";
import { markAllNotificationsRead, markNotificationRead } from "./notification-api";
import { notificationKeys } from "./notification-queries";

export function useNotificationActions() {
  const queryClient = useQueryClient();
  const userId = useCurrentUser()?.id ?? "";

  const refreshNotifications = () =>
    queryClient.invalidateQueries({ queryKey: notificationKeys.all });

  const markRead = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: refreshNotifications,
  });

  const markAllRead = useMutation({
    mutationFn: markAllNotificationsRead,
    onSuccess: async () => {
      queryClient.setQueryData(notificationKeys.unreadCount(userId), { count: 0 });
      await refreshNotifications();
    },
  });

  return { markRead, markAllRead };
}

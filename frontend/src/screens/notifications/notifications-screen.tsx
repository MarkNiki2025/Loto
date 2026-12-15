"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  notificationsQueryOptions,
  useNotificationActions,
  useUnreadCountQuery,
  type NotificationItem,
  type NotificationType,
  type NotificationsFilter,
} from "@/entities/notification";
import { useCurrentUser } from "@/entities/user";
import { Link, useRouter } from "@/i18n/navigation";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";

const TYPE_TITLE_KEYS = {
  OUTBID: "types.outbid",
  WON: "types.won",
  LOT_ENDING: "types.lotEnding",
  LOT_SOLD: "types.lotSold",
  LOT_APPROVED: "types.lotApproved",
  LOT_REJECTED: "types.lotRejected",
} as const satisfies Record<NotificationType, string>;

function NotificationsSkeleton() {
  return (
    <div className="grid gap-3" aria-hidden>
      {Array.from({ length: 5 }, (_, index) => (
        <div key={index} className="grid gap-3 rounded-2xl border bg-card p-4">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  );
}

type NotificationCardProps = {
  notification: NotificationItem;
  pending: boolean;
  onOpen: (notification: NotificationItem) => void;
  onMarkRead: (notification: NotificationItem) => void;
};

function NotificationCard({
  notification,
  pending,
  onOpen,
  onMarkRead,
}: NotificationCardProps) {
  const t = useTranslations("notificationsPage");
  const format = useFormatter();
  const formatMoney = useFormatMoney();
  const payload = notification.payload;
  const lotTitle =
    typeof payload.lotTitle === "string" ? payload.lotTitle : t("unknownLot");
  const amount =
    typeof payload.amount === "number" ? formatMoney(payload.amount) : null;
  const isUnread = notification.readAt === null;
  const canOpenLot =
    notification.lotId !== null && notification.type !== "LOT_REJECTED";

  const message = (() => {
    switch (notification.type) {
      case "OUTBID":
        return amount
          ? t("messages.outbid", { lotTitle, amount })
          : t("messages.outbidWithoutAmount", { lotTitle });
      case "WON":
        return amount
          ? t("messages.won", { lotTitle, amount })
          : t("messages.wonWithoutAmount", { lotTitle });
      case "LOT_ENDING":
        return t("messages.lotEnding", { lotTitle });
      case "LOT_SOLD": {
        const winner =
          typeof payload.winnerUsername === "string"
            ? payload.winnerUsername
            : t("unknownUser");
        return amount
          ? t("messages.lotSold", { lotTitle, amount, winner })
          : t("messages.lotSoldWithoutAmount", { lotTitle, winner });
      }
      case "LOT_APPROVED":
        return t("messages.lotApproved", { lotTitle });
      case "LOT_REJECTED": {
        const reason =
          typeof payload.reason === "string" && payload.reason.trim()
            ? payload.reason
            : t("noReason");
        return t("messages.lotRejected", { lotTitle, reason });
      }
    }
  })();

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold">{t(TYPE_TITLE_KEYS[notification.type])}</h2>
        <span
          className={cn(
            "shrink-0 rounded-full px-2 py-1 text-xs font-medium",
            isUnread
              ? "bg-gold/15 text-gold"
              : "bg-muted text-muted-foreground",
          )}
        >
          {isUnread ? t("unread") : t("read")}
        </span>
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
      {notification.type === "OUTBID" && payload.autoBidExhausted === true ? (
        <p className="text-sm text-muted-foreground">{t("messages.autoBidStopped")}</p>
      ) : null}
      <time
        dateTime={notification.createdAt}
        className="text-xs text-muted-foreground"
      >
        {format.dateTime(new Date(notification.createdAt), {
          dateStyle: "medium",
          timeStyle: "short",
        })}
      </time>
    </>
  );

  return (
    <li>
      <article
        className={cn(
          "grid gap-3 rounded-2xl border bg-card p-4 transition-colors",
          isUnread && "border-gold/40 bg-gold/5",
        )}
      >
        {canOpenLot ? (
          <Link
            href={`/lots/${notification.lotId}`}
            onClick={(event) => {
              if (!isUnread) return;
              event.preventDefault();
              if (!pending) onOpen(notification);
            }}
            aria-busy={pending}
            className="grid gap-2 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {content}
            <span className="text-sm font-medium text-gold">{t("openLot")}</span>
          </Link>
        ) : (
          <>
            {content}
            {isUnread ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => onMarkRead(notification)}
                className="w-fit"
              >
                {t("markRead")}
              </Button>
            ) : null}
          </>
        )}
      </article>
    </li>
  );
}

export function NotificationsScreen() {
  const t = useTranslations("notificationsPage");
  const user = useCurrentUser();
  const router = useRouter();
  const [filter, setFilter] = useState<NotificationsFilter>("all");
  const {
    data,
    status,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useInfiniteQuery(
    notificationsQueryOptions(user?.id ?? "", filter),
  );
  const { data: unreadCount = 0 } = useUnreadCountQuery();
  const { markRead, markAllRead } = useNotificationActions();
  const notifications = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  const markNotificationRead = async (notification: NotificationItem) => {
    try {
      await markRead.mutateAsync(notification.id);
      if (notification.lotId !== null) {
        router.push(`/lots/${notification.lotId}`);
      }
    } catch {
      toast.error(t("actions.readError"));
    }
  };

  const markOrphanRead = async (notification: NotificationItem) => {
    try {
      await markRead.mutateAsync(notification.id);
    } catch {
      toast.error(t("actions.readError"));
    }
  };

  const markEveryNotificationRead = async () => {
    try {
      await markAllRead.mutateAsync();
    } catch {
      toast.error(t("actions.allReadError"));
    }
  };

  return (
    <div className="mx-auto grid w-full max-w-4xl gap-6 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={unreadCount === 0 || markAllRead.isPending}
          onClick={() => void markEveryNotificationRead()}
        >
          {markAllRead.isPending ? t("actions.markingAllRead") : t("actions.markAllRead")}
        </Button>
      </header>

      <div
        className="flex w-fit gap-2 rounded-xl border bg-card p-1"
        role="tablist"
        aria-label={t("filters.label")}
      >
        {(["all", "unread"] as const).map((value) => (
          <button
            key={value}
            id={`notifications-tab-${value}`}
            type="button"
            role="tab"
            aria-selected={filter === value}
            aria-controls="notifications-panel"
            onClick={() => setFilter(value)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              filter === value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {value === "all" ? t("filters.all") : t("filters.unread")}
          </button>
        ))}
      </div>

      <section
        id="notifications-panel"
        role="tabpanel"
        aria-labelledby={`notifications-tab-${filter}`}
        aria-busy={status === "pending"}
      >
        {status === "pending" ? (
          <NotificationsSkeleton />
        ) : status === "error" && notifications.length === 0 ? (
          <div
            role="alert"
            className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-16 text-center"
          >
            <p className="text-lg font-semibold">{t("error.title")}</p>
            <p className="text-sm text-muted-foreground">{t("error.description")}</p>
            <Button variant="outline" onClick={() => void refetch()}>
              {t("error.retry")}
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
            <p className="text-lg font-semibold">
              {filter === "all" ? t("empty.all.title") : t("empty.unread.title")}
            </p>
            <p className="max-w-md text-sm text-muted-foreground">
              {filter === "all"
                ? t("empty.all.description")
                : t("empty.unread.description")}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {status === "error" ? (
              <div
                role="alert"
                className="flex items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm"
              >
                <span>{t("error.description")}</span>
                <Button variant="outline" size="sm" onClick={() => void refetch()}>
                  {t("error.retry")}
                </Button>
              </div>
            ) : null}
            <ul className="grid gap-3">
              {notifications.map((notification) => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  pending={markRead.isPending && markRead.variables === notification.id}
                  onOpen={(item) => void markNotificationRead(item)}
                  onMarkRead={(item) => void markOrphanRead(item)}
                />
              ))}
            </ul>
            {hasNextPage ? (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  disabled={isFetchingNextPage}
                  onClick={() => void fetchNextPage()}
                >
                  {isFetchingNextPage ? t("loadingMore") : t("loadMore")}
                </Button>
              </div>
            ) : (
              <p className="py-2 text-center text-sm text-muted-foreground">{t("end")}</p>
            )}
            {isFetchNextPageError ? (
              <div role="alert" className="flex justify-center">
                <Button variant="outline" onClick={() => void fetchNextPage()}>
                  {t("error.retry")}
                </Button>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
}

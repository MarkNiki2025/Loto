"use client";

import { Bell } from "lucide-react";
import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/entities/user";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/shared/components/button";
import { cn } from "@/shared/lib/utils";
import { useUnreadCountQuery } from "../api/notification-queries";

export function NotificationBell() {
  const t = useTranslations("header");
  const user = useCurrentUser();
  const { data: unread = 0 } = useUnreadCountQuery();

  if (!user) return null;

  return (
    <Link
      href="/notifications"
      aria-label={t("notifications", { count: unread })}
      className={cn(buttonVariants({ variant: "outline", size: "icon" }), "relative rounded-full")}
    >
      <Bell className="text-gold" aria-hidden />
      {unread > 0 ? (
        <span className="absolute top-1 right-1 size-2 rounded-full bg-live ring-2 ring-background" aria-hidden />
      ) : null}
    </Link>
  );
}

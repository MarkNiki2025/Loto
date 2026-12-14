"use client";

import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { logout, useCurrentUser, useSessionStatus } from "@/entities/user";
import { Link, usePathname } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/shared/components/button";
import { Skeleton } from "@/shared/components/skeleton";

export function UserMenu() {
  const t = useTranslations("header");
  const status = useSessionStatus();
  const user = useCurrentUser();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [isLeaving, setIsLeaving] = useState(false);

  if (status === "idle" || status === "loading") {
    return <Skeleton className="h-8 w-20" />;
  }

  if (!user) {
    return (
      <Link
        href={{ pathname: "/login", query: { next: pathname } }}
        className={buttonVariants({ size: "sm" })}
      >
        {t("login")}
      </Link>
    );
  }

  const handleLogout = async () => {
    setIsLeaving(true);
    await logout()
      .catch(() => undefined)
      .finally(() => {
        queryClient.clear();
        setIsLeaving(false);
      });
  };

  return (
    <div className="flex items-center gap-1">
      <span className="hidden max-w-32 truncate text-sm text-muted-foreground xl:inline">
        {user.username}
      </span>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("logout")}
        disabled={isLeaving}
        onClick={handleLogout}
      >
        <LogOut aria-hidden />
      </Button>
    </div>
  );
}

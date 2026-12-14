"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { logout, useCurrentUser, useSessionStatus } from "@/entities/user";
import { Link } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/shared/components/button";
import { Skeleton } from "@/shared/components/skeleton";

export function SessionPanel() {
  const t = useTranslations("HomePage");
  const status = useSessionStatus();
  const user = useCurrentUser();
  const queryClient = useQueryClient();
  const [isLeaving, setIsLeaving] = useState(false);

  if (status === "idle" || status === "loading") {
    return <Skeleton className="h-9 w-56" />;
  }

  if (status === "authenticated" && user) {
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
      <div className="flex flex-col items-center gap-3">
        <p className="text-muted-foreground">
          {t("signedInAs", { username: user.username })}
        </p>
        <Button variant="outline" onClick={handleLogout} disabled={isLeaving}>
          {t("logout")}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link href="/login" className={buttonVariants({ size: "lg" })}>
        {t("login")}
      </Link>
      <Link href="/register" className={buttonVariants({ variant: "outline", size: "lg" })}>
        {t("register")}
      </Link>
    </div>
  );
}

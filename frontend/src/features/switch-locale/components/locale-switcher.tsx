"use client";

import { useLocale, useTranslations } from "next-intl";
import { useTransition } from "react";
import { updateUserLocale, useSessionStatus, type UserLocale } from "@/entities/user";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { Button } from "@/shared/components/button";

export function LocaleSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const status = useSessionStatus();
  const [isPending, startTransition] = useTransition();

  const changeLocale = (next: UserLocale) => {
    if (next === locale) return;

    const href = `${pathname}${window.location.search}`;
    startTransition(() => router.replace(href, { locale: next }));

    if (status === "authenticated") {
      void updateUserLocale(next).catch(() => undefined);
    }
  };

  return (
    <div
      role="group"
      aria-label={t("language")}
      className="flex items-center gap-0.5 rounded-lg border p-0.5"
    >
      {routing.locales.map((item) => (
        <Button
          key={item}
          size="xs"
          variant={item === locale ? "secondary" : "ghost"}
          aria-pressed={item === locale}
          disabled={isPending}
          onClick={() => changeLocale(item)}
        >
          {item.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}

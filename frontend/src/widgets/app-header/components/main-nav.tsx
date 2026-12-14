"use client";

import { useTranslations } from "next-intl";
import { useCurrentUser } from "@/entities/user";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/shared/lib/utils";

const USER_LINKS = [
  { href: "/lots", key: "catalog" },
  { href: "/bids", key: "myBids" },
  { href: "/sell/new", key: "sell", activePrefix: "/sell" },
  { href: "/wallet", key: "wallet" },
] as const;

const ADMIN_LINKS = [
  { href: "/lots", key: "catalog" },
  { href: "/admin/moderation", key: "moderation", activePrefix: "/admin" },
] as const;

type NavLink = { href: string; key: string; activePrefix?: string };

export function MainNav({ className }: { className?: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const user = useCurrentUser();
  const links: readonly NavLink[] = user?.role === "ADMIN" ? ADMIN_LINKS : USER_LINKS;

  return (
    <nav aria-label={t("label")} className={className}>
      <ul className="flex items-center gap-1">
        {links.map((link) => {
          const prefix = link.activePrefix ?? link.href;
          const isActive = pathname === prefix || pathname.startsWith(`${prefix}/`);

          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(link.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

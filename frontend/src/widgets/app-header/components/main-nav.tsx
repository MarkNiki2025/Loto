"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { becomeSeller, useCurrentUser } from "@/entities/user";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";
import { cn } from "@/shared/lib/utils";
import type { MainNavProps, NavLink } from "../types/type";

const NAV_LINK_CLASS =
  "rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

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

export function MainNav({ className }: MainNavProps) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const user = useCurrentUser();
  const links: readonly NavLink[] = user?.role === "ADMIN" ? ADMIN_LINKS : USER_LINKS;
  const visibleLinks = links.filter((link) => link.key !== "sell");
  const isSeller = user?.role === "SELLER";
  const canBecomeSeller = user?.role === "BIDDER";

  return (
    <nav aria-label={t("label")} className={className}>
      <ul className="flex items-center gap-1">
        {visibleLinks.map((link) => {
          const prefix = link.activePrefix ?? link.href;
          const isActive = pathname === prefix || pathname.startsWith(`${prefix}/`);

          return (
            <li key={link.href} className="shrink-0">
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  NAV_LINK_CLASS,
                  isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {t(link.key)}
              </Link>
            </li>
          );
        })}
        {isSeller ? (
          <li className="shrink-0">
            <Link
              href="/sell/new"
              aria-current={
                pathname === "/sell" || pathname.startsWith("/sell/")
                  ? "page"
                  : undefined
              }
              className={cn(
                NAV_LINK_CLASS,
                pathname === "/sell" || pathname.startsWith("/sell/")
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {t("sell")}
            </Link>
          </li>
        ) : null}
        {canBecomeSeller ? <BecomeSellerNavItem /> : null}
      </ul>
    </nav>
  );
}

function BecomeSellerNavItem() {
  const t = useTranslations("nav");
  const router = useRouter();
  const errorMessage = useApiErrorMessage();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleBecomeSeller = async () => {
    setPending(true);
    setError(null);
    try {
      await becomeSeller();
      setOpen(false);
      router.push("/sell/new");
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setPending(false);
    }
  };

  return (
    <li className="shrink-0">
      <Dialog.Root
        open={open}
        onOpenChange={(nextOpen) => {
          if (pending) return;
          setOpen(nextOpen);
          if (nextOpen) setError(null);
        }}
      >
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          className={cn(NAV_LINK_CLASS, "text-muted-foreground hover:text-foreground")}
          onClick={() => {
            setError(null);
            setOpen(true);
          }}
        >
          {t("sell")}
        </button>
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 data-[open]:animate-in data-[open]:fade-in-0" />
          <Dialog.Viewport className="fixed inset-0 z-50 grid place-items-center p-4">
            <Dialog.Popup className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl outline-none data-[open]:animate-in data-[open]:fade-in-0">
              <Dialog.Title className="font-display text-xl font-semibold">
                {t("sellerUpgrade.title")}
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-muted-foreground">
                {t("sellerUpgrade.description")}
              </Dialog.Description>
              {error ? (
                <p role="alert" className="mt-4 text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              <div className="mt-6 flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={pending}
                  onClick={() => setOpen(false)}
                >
                  {t("sellerUpgrade.cancel")}
                </Button>
                <Button
                  type="button"
                  disabled={pending}
                  onClick={() => void handleBecomeSeller()}
                >
                  {pending
                    ? t("sellerUpgrade.pending")
                    : t("sellerUpgrade.confirm")}
                </Button>
              </div>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </li>
  );
}

import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { UserMenu } from "@/features/auth";
import { AdminEmailTemplatesButton } from "@/features/admin-email-templates";
import { LocaleSwitcher } from "@/features/switch-locale";
import { ThemeToggle } from "@/features/switch-theme";
import { Link } from "@/i18n/navigation";
import { BalanceChip } from "./balance-chip";
import { MainNav } from "./main-nav";
import { NotificationBell } from "./notification-bell";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/lots" className="flex shrink-0 items-center gap-1.5 text-lg font-semibold text-gold">
          <span aria-hidden>◈</span>
          LiveBid
        </Link>
        <Suspense fallback={<Skeleton className="hidden h-8 w-80 md:block" />}>
          <MainNav className="hidden md:block" />
        </Suspense>
        <div className="ml-auto flex items-center gap-2">
          <BalanceChip />
          <NotificationBell />
          <AdminEmailTemplatesButton />
          <Suspense fallback={<Skeleton className="h-8 w-20" />}>
            <LocaleSwitcher />
          </Suspense>
          <ThemeToggle />
          <Suspense fallback={<Skeleton className="h-8 w-20" />}>
            <UserMenu />
          </Suspense>
        </div>
      </div>
      <Suspense fallback={null}>
        <MainNav className="overflow-x-auto border-t px-2 py-1 scrollbar:none md:hidden" />
      </Suspense>
    </header>
  );
}

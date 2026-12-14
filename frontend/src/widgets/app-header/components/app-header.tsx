import { NotificationBell } from "@/entities/notification";
import { BalanceChip } from "@/entities/wallet";
import { UserMenu } from "@/features/auth";
import { LocaleSwitcher } from "@/features/switch-locale";
import { ThemeToggle } from "@/features/switch-theme";
import { Link } from "@/i18n/navigation";
import { MainNav } from "./main-nav";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Link href="/lots" className="flex shrink-0 items-center gap-1.5 text-lg font-semibold text-gold">
          <span aria-hidden>◈</span>
          LiveBid
        </Link>
        <MainNav className="hidden md:block" />
        <div className="ml-auto flex items-center gap-2">
          <BalanceChip />
          <NotificationBell />
          <LocaleSwitcher />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
      <MainNav className="overflow-x-auto border-t px-2 py-1 [scrollbar-width:none] md:hidden" />
    </header>
  );
}

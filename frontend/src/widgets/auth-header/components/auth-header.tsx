import { LocaleSwitcher } from "@/features/switch-locale";
import { ThemeToggle } from "@/features/switch-theme";
import { Link } from "@/i18n/navigation";

export function AuthHeader() {
  return (
    <header className="flex h-16 items-center justify-between border-b px-4 sm:px-6">
      <Link href="/lots" className="flex items-center gap-1.5 text-lg font-semibold text-gold">
        <span aria-hidden>◈</span>
        LiveBid
      </Link>
      <div className="flex items-center gap-2">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}

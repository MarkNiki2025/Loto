import { Hammer } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import type { PlaceholderScreenProps } from "../types/type";

export function PlaceholderScreen({ titleKey }: PlaceholderScreenProps) {
  const t = useTranslations("placeholder");
  const tNav = useTranslations("nav");

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      <Hammer className="size-10 text-gold" aria-hidden />
      <h1 className="font-display text-3xl font-semibold">{tNav(titleKey)}</h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Link href="/lots" className={buttonVariants({ variant: "outline" })}>
        {t("backToCatalog")}
      </Link>
    </div>
  );
}

"use client";

import { LogIn } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FINISHED_LOT_STATUSES, type LotStatus } from "@/entities/lot";
import { useWalletQuery } from "@/entities/wallet";
import { AutoBidForm } from "@/features/auto-bid";
import { BidForm, useBidAccess } from "@/features/place-bid";
import { Link } from "@/i18n/navigation";
import type { LotSectionProps } from "../types/type";
import { LotEndedBanner } from "./lot-ended-banner";
import { WalletLine } from "./wallet-line";

const isFinished = (status: LotStatus) =>
  (FINISHED_LOT_STATUSES as readonly LotStatus[]).includes(status);

export function BidPanel({ lot }: LotSectionProps) {
  const t = useTranslations("lot.access");
  const access = useBidAccess(lot);
  const { data: wallet } = useWalletQuery();

  if (isFinished(lot.status)) return <LotEndedBanner lot={lot} />;

  if (lot.status !== "LIVE") {
    return <Notice>{t("scheduled")}</Notice>;
  }

  if (access === "loading") return <Skeleton className="h-48 w-full rounded-2xl" />;

  if (access === "guest") {
    return (
      <div className="grid gap-3 rounded-2xl border bg-card p-5 text-center">
        <p className="text-sm text-muted-foreground">{t("guest")}</p>
        <Link
          href={{ pathname: "/login", query: { next: `/lots/${lot.id}` } }}
          className={buttonVariants({ size: "lg" })}
        >
          <LogIn aria-hidden />
          {t("login")}
        </Link>
      </div>
    );
  }

  if (access === "admin") return <Notice>{t("admin")}</Notice>;
  if (access === "owner") return <Notice>{t("owner")}</Notice>;

  return (
    <section className="grid gap-3 rounded-2xl border bg-card p-5">
      <BidForm lot={lot} available={wallet?.available ?? null} />
      <AutoBidForm lot={lot} />
      <WalletLine />
    </section>
  );
}

function Notice({ children }: React.PropsWithChildren) {
  return (
    <p className="rounded-2xl border bg-card p-5 text-center text-sm text-muted-foreground">{children}</p>
  );
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { lotQueryOptions } from "@/entities/lot";
import { useLiveLot } from "@/features/live-lot";
import { isApiError } from "@/shared/api";
import { useLotId } from "./hooks/use-lot-id";
import { BidHistory } from "./components/bid-history";
import { BidPanel } from "./components/bid-panel";
import { LotCover } from "./components/lot-cover";
import { LotDescription } from "./components/lot-description";
import { LotHeader } from "./components/lot-header";
import { LotScreenSkeleton } from "./components/lot-screen-skeleton";
import { MobileBidBar } from "./components/mobile-bid-bar";
import { PriceChart } from "./components/price-chart";
import { PricePanel } from "./components/price-panel";

export function LotScreen() {
  const t = useTranslations("lot.error");
  const lotId = useLotId();
  const { data: lot, status, error, refetch, isRefetching } = useQuery(lotQueryOptions(lotId));

  useLiveLot(lotId);

  if (status === "pending") return <LotScreenSkeleton />;

  if (status === "error") {
    if (isApiError(error) && error.status === 404) notFound();

    return (
      <div role="alert" className="mx-auto my-16 grid max-w-md gap-3 rounded-2xl border bg-card p-8 text-center">
        <p className="text-lg font-semibold">{t("title")}</p>
        <p className="text-sm text-muted-foreground">{t("description")}</p>
        <Button variant="outline" onClick={() => void refetch()} disabled={isRefetching}>
          {t("retry")}
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 pt-6 pb-36 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:pb-10">
        <div className="grid min-w-0 content-start gap-6">
          <LotHeader lot={lot} />
          <LotCover lot={lot} />
          <PriceChart lotId={lot.id} />
          <LotDescription lot={lot} />
        </div>
        <aside className="grid content-start gap-4 lg:sticky lg:top-20 lg:self-start">
          <PricePanel lot={lot} />
          <BidPanel lot={lot} />
          <BidHistory lotId={lot.id} status={lot.status} />
        </aside>
      </div>
      <MobileBidBar lot={lot} />
    </>
  );
}

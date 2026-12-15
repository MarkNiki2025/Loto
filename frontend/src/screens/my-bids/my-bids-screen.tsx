"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { myBidsQueryOptions, type MyBidsFilter } from "@/features/my-bids";
import { cn } from "@/shared/lib/utils";
import { MyBidCard } from "./components/my-bid-card";

const MY_BIDS_GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

function MyBidsGridSkeleton() {
  return (
    <div className={MY_BIDS_GRID_CLASS} aria-hidden>
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="overflow-hidden rounded-2xl border bg-card">
          <Skeleton className="aspect-16/7 w-full rounded-none" />
          <div className="grid gap-3 p-4">
            <Skeleton className="h-6 w-3/4" />
            <div className="grid grid-cols-2 gap-3 border-t pt-3">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
            <Skeleton className="h-5 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function tMyBidsScreen() {
  const t = useTranslations("myBids");
  const [filter, setFilter] = useState<MyBidsFilter>("active");
  const {
    data,
    status,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery(myBidsQueryOptions(filter));
  const items = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6">
      <header className="grid gap-2">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground">{t("description")}</p>
      </header>

      <div className="flex w-fit gap-2 rounded-xl border bg-card p-1" role="tablist" aria-label={t("tabs.label")}>
        {(["active", "ended"] as const).map((value) => (
          <button
            key={value}
            id={`my-bids-tab-${value}`}
            type="button"
            role="tab"
            aria-selected={filter === value}
            aria-controls="my-bids-panel"
            onClick={() => setFilter(value)}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
              filter === value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {t(`tabs.${value}`)}
          </button>
        ))}
      </div>

      <section
        id="my-bids-panel"
        role="tabpanel"
        aria-labelledby={`my-bids-tab-${filter}`}
        aria-busy={status === "pending"}
      >
        {status === "pending" ? (
          <MyBidsGridSkeleton />
        ) : status === "error" && items.length === 0 ? (
          <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-16 text-center">
            <p className="text-lg font-semibold">{t("error.title")}</p>
            <p className="text-sm text-muted-foreground">{t("error.description")}</p>
            <Button variant="outline" onClick={() => void refetch()}>
              {t("error.retry")}
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
            <p className="text-lg font-semibold">{t(`empty.${filter}.title`)}</p>
            <p className="max-w-md text-sm text-muted-foreground">
              {t(`empty.${filter}.description`)}
            </p>
            {filter === "active" ? (
              <Link href="/lots" className={buttonVariants({ variant: "outline" })}>
                {t("browseLots")}
              </Link>
            ) : null}
          </div>
        ) : (
          <div className="grid gap-6">
            {status === "error" ? (
              <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm">
                <span>{t("error.description")}</span>
                <Button variant="outline" size="sm" onClick={() => void refetch()}>
                  {t("error.retry")}
                </Button>
              </div>
            ) : null}
            <div className={MY_BIDS_GRID_CLASS}>
              {items.map((item) => (
                <MyBidCard key={item.lotId} item={item} />
              ))}
            </div>
            {hasNextPage ? (
              <div className="flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => void fetchNextPage()}
                  disabled={isFetchingNextPage}
                >
                  {isFetchingNextPage ? t("loadingMore") : t("loadMore")}
                </Button>
              </div>
            ) : (
              <p className="py-2 text-center text-sm text-muted-foreground">{t("end")}</p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

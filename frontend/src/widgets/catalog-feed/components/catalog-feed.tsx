"use client";

import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useCallback, useMemo } from "react";
import { VirtuosoGrid } from "react-virtuoso";
import { LotCard, LotCardSkeleton } from "@/components";
import { catalogQueryOptions, lotQueryOptions, type LotCardData } from "@/entities/lot";
import { useCatalogParams } from "@/features/catalog-filters";
import { Button } from "@/components/ui/button";
import { cn } from "@/shared/lib/utils";
import type {
  CatalogFeedProps,
  CatalogGridSkeletonProps,
  FeedContext,
  FeedFooterProps,
} from "../types/type";

export const CATALOG_GRID_CLASS =
  "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

export function CatalogGridSkeleton({ count = 8 }: CatalogGridSkeletonProps) {
  return (
    <div className={CATALOG_GRID_CLASS}>
      {Array.from({ length: count }, (_, index) => (
        <LotCardSkeleton key={index} />
      ))}
    </div>
  );
}

function FeedFooter({ context }: FeedFooterProps) {
  const t = useTranslations("catalog");
  if (!context) return null;

  if (context.isFetchingNextPage) {
    return (
      <div className="pt-4">
        <CatalogGridSkeleton count={4} />
      </div>
    );
  }

  if (!context.hasNextPage && context.total > 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{t("end")}</p>;
  }

  return null;
}

const GRID_COMPONENTS = { Footer: FeedFooter };

export function CatalogFeed({ filters }: CatalogFeedProps) {
  const t = useTranslations("catalog");
  const queryClient = useQueryClient();
  const { hasActiveFilters, resetFilters, isPending: isNavigating } = useCatalogParams();

  const {
    data,
    status,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isRefetching,
  } = useInfiniteQuery(catalogQueryOptions(filters));

  const lots = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);

  const prefetchLot = useCallback(
    (id: number) => void queryClient.prefetchQuery(lotQueryOptions(id)),
    [queryClient],
  );

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const context = useMemo<FeedContext>(
    () => ({ isFetchingNextPage, hasNextPage, total: lots.length }),
    [hasNextPage, isFetchingNextPage, lots.length],
  );

  if (status === "pending") {
    return <CatalogGridSkeleton />;
  }

  if (status === "error" && lots.length === 0) {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-16 text-center">
        <p className="text-lg font-semibold">{t("error.title")}</p>
        <p className="text-sm text-muted-foreground">{t("error.description")}</p>
        <Button variant="outline" onClick={() => void refetch()} disabled={isRefetching}>
          {t("error.retry")}
        </Button>
      </div>
    );
  }

  if (lots.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed px-6 py-16 text-center">
        <p className="text-lg font-semibold">{t("empty.title")}</p>
        <p className="text-sm text-muted-foreground">{t("empty.description")}</p>
        {hasActiveFilters ? (
          <Button variant="outline" onClick={resetFilters}>
            {t("empty.reset")}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div aria-busy={isNavigating} className={cn("transition-opacity", isNavigating && "opacity-60")}>
      <VirtuosoGrid<LotCardData, FeedContext>
        useWindowScroll
        data={lots}
        context={context}
        components={GRID_COMPONENTS}
        computeItemKey={(_, lot) => lot.id}
        listClassName={CATALOG_GRID_CLASS}
        itemContent={(_, lot) => <LotCard lot={lot} onIntent={prefetchLot} />}
        endReached={loadMore}
        increaseViewportBy={600}
      />
    </div>
  );
}

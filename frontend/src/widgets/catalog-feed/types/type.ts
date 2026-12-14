import type { CatalogFilters } from "@/entities/lot";

export type FeedContext = {
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  total: number;
};

export type FeedFooterProps = {
  context?: FeedContext;
};

export type CatalogFeedProps = {
  filters: CatalogFilters;
};

export type CatalogGridSkeletonProps = {
  count?: number;
};

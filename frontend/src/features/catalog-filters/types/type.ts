import type { CatalogFilters } from "@/entities/lot";

export type CatalogFiltersPatch = {
  [K in keyof CatalogFilters]?: CatalogFilters[K] | undefined;
};

export type CatalogToolbarProps = {
  filters: CatalogFilters;
};

export type CategoryTabsProps = {
  value?: string;
  onChange: (slug: string | undefined) => void;
};

export type SearchInputProps = {
  value?: string;
  onChange: (value: string | undefined) => void;
};

export type PriceRange = {
  minPrice?: number;
  maxPrice?: number;
};

export type PriceFilterProps = PriceRange & {
  onChange: (range: PriceRange) => void;
};

export type SelectOption<T extends string> = {
  value: T;
  label: string;
};

export type SelectFilterProps<T extends string> = {
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
};

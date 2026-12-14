import { queryOptions } from "@tanstack/react-query";
import { request } from "@/shared/api";
import type { Category } from "../model/types";

export const categoriesQueryOptions = () =>
  queryOptions({
    queryKey: ["categories"],
    queryFn: ({ signal }) => request<Category[]>("/categories", { auth: false, signal }),
    staleTime: 10 * 60_000,
  });

import { Skeleton } from "@/shared/components/skeleton";

export function LotCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border bg-card" aria-hidden>
      <Skeleton className="aspect-[16/7] rounded-none" />
      <div className="grid gap-2 p-4">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="mt-1 h-7 w-1/2" />
      </div>
    </div>
  );
}

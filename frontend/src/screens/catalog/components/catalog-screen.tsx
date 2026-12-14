import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { CatalogGridSkeleton } from "@/widgets/catalog-feed";
import { CatalogView } from "./catalog-view";

function ToolbarSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden>
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="hidden h-9 w-80 md:block" />
      </div>
      <Skeleton className="h-10 w-full" />
    </div>
  );
}

export function CatalogScreen() {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6">
      <Suspense
        fallback={
          <>
            <ToolbarSkeleton />
            <CatalogGridSkeleton />
          </>
        }
      >
        <CatalogView />
      </Suspense>
    </div>
  );
}

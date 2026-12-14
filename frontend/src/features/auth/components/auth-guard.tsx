"use client";

import { useEffect } from "react";
import { useSessionStatus } from "@/entities/user";
import { usePathname, useRouter } from "@/i18n/navigation";
import { GuardSkeleton } from "./guard-skeleton";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const status = useSessionStatus();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status !== "guest") return;
    router.replace({
      pathname: "/login",
      query: { next: `${pathname}${window.location.search}` },
    });
  }, [status, pathname, router]);

  if (status !== "authenticated") return <GuardSkeleton />;

  return children;
}

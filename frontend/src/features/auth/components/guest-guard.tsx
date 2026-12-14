"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useSessionStatus } from "@/entities/user";
import { useRouter } from "@/i18n/navigation";
import { getSafeRedirect } from "../lib/safe-redirect";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const status = useSessionStatus();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");

  useEffect(() => {
    if (status === "authenticated") {
      router.replace(getSafeRedirect(next));
    }
  }, [status, next, router]);

  if (status === "authenticated") return null;

  return children;
}

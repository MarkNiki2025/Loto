"use client";

import { useEffect } from "react";
import { useSessionStatus } from "@/entities/user";
import { useRouter } from "@/i18n/navigation";
import { getSafeRedirect } from "../lib/safe-redirect";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const status = useSessionStatus();
  const router = useRouter();

  useEffect(() => {
    if (status !== "authenticated") return;
    const next = new URLSearchParams(window.location.search).get("next");
    router.replace(getSafeRedirect(next));
  }, [status, router]);

  if (status === "authenticated") return null;

  return children;
}

"use client";

import { useEffect } from "react";
import { useCurrentUser } from "@/entities/user";
import { useRouter } from "@/i18n/navigation";
import { DEFAULT_REDIRECT } from "../lib/safe-redirect";
import type { RoleGuardProps } from "../types/type";
import { AuthGuard } from "./auth-guard";
import { GuardSkeleton } from "./guard-skeleton";

function RoleCheck({ roles, children }: RoleGuardProps) {
  const user = useCurrentUser();
  const router = useRouter();
  const isAllowed = !!user && roles.includes(user.role);

  useEffect(() => {
    if (!isAllowed) router.replace(DEFAULT_REDIRECT);
  }, [isAllowed, router]);

  if (!isAllowed) return <GuardSkeleton />;

  return children;
}

export function RoleGuard({ roles, children }: RoleGuardProps) {
  return (
    <AuthGuard>
      <RoleCheck roles={roles}>{children}</RoleCheck>
    </AuthGuard>
  );
}

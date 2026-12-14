"use client";

import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { LotStatusBadge } from "@/components";
import { Link } from "@/i18n/navigation";
import type { LotSectionProps } from "../types/type";
import { ConnectionBadge } from "./connection-badge";

export function LotHeader({ lot }: LotSectionProps) {
  const t = useTranslations("lot");

  return (
    <div className="grid gap-3">
      <Link href="/lots" className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        {t("back")}
      </Link>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{lot.title}</h1>
        <div className="flex items-center gap-2">
          <LotStatusBadge status={lot.status} />
          <ConnectionBadge />
        </div>
      </div>
    </div>
  );
}

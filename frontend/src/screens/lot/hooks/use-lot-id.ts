"use client";

import { notFound, useParams } from "next/navigation";
import type { LotRouteParams } from "../types/type";

export function useLotId(): number {
  const params = useParams<LotRouteParams>();
  const lotId = Number(params.id);

  if (!Number.isInteger(lotId) || lotId <= 0) notFound();

  return lotId;
}

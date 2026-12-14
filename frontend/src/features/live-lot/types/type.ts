import type { QueryClient } from "@tanstack/react-query";
import type { LotEventMessage } from "@/entities/lot";

export type LiveLotNotice =
  | { kind: "outbid"; username: string; amount: number }
  | { kind: "extended"; minutes: number; count: number; max: number }
  | { kind: "won" }
  | { kind: "closed" };

export type ApplyLotEventOptions = {
  queryClient: QueryClient;
  event: LotEventMessage;
  userId: string | null;
};

"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Crown, TriangleAlert, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { cn } from "@/shared/lib/utils";
import { useLeaderState } from "../hooks/use-leader-state";
import type { LotIdProps } from "../types/type";

export function LeaderStatus({ lotId }: LotIdProps) {
  const t = useTranslations("lot.leader");
  const reduceMotion = useReducedMotion();
  const state = useLeaderState(lotId);

  if (state.kind === "none") return null;

  return (
    <div role="status" aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={state.kind}
          initial={reduceMotion ? false : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
          className={cn(
            "flex items-start gap-2 rounded-xl border px-3 py-2 text-sm",
            state.kind === "you" && "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            state.kind === "outbid" && "border-destructive/40 bg-destructive/10 text-destructive",
            state.kind === "other" && "bg-muted/40 text-muted-foreground",
          )}
        >
          {state.kind === "you" ? (
            <>
              <Crown className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="font-medium">{state.pending ? t("pending") : t("you")}</span>
            </>
          ) : state.kind === "outbid" ? (
            <>
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span className="grid">
                <span className="font-medium">{t("outbid")}</span>
                <span className="line-clamp-2 text-xs opacity-80">
                  {t("outbidHint", { username: state.leader.username })}
                </span>
              </span>
            </>
          ) : (
            <>
              <UserRound className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{t("other", { username: state.leader.username })}</span>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

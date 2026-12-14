"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { lotKeys, type JoinLotAck, type LotEventMessage } from "@/entities/lot";
import { useCurrentUser } from "@/entities/user";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { getSocket, SOCKET_ACK_TIMEOUT_MS, SocketEvent } from "@/shared/lib/socket";
import type { LiveLotNotice } from "../types/type";
import { applyLotEvent } from "./apply-lot-event";

export function useLiveLot(lotId: number) {
  const queryClient = useQueryClient();
  const userId = useCurrentUser()?.id ?? null;
  const t = useTranslations("lot.live");
  const formatMoney = useFormatMoney();

  const lastEventId = useRef<number | null>(null);
  const notify = useRef<(notice: LiveLotNotice) => void>(() => undefined);
  const userRef = useRef(userId);

  useEffect(() => {
    userRef.current = userId;
    notify.current = (notice) => {
      if (notice.kind === "outbid") {
        toast.warning(t("outbid"), {
          description: t("outbidBy", { username: notice.username, amount: formatMoney(notice.amount) }),
        });
      } else if (notice.kind === "extended") {
        toast.info(t("extended", { minutes: notice.minutes }), {
          description: t("extendedCount", { count: notice.count, max: notice.max }),
        });
      } else if (notice.kind === "won") {
        toast.success(t("won"));
      } else {
        toast(t("closed"));
      }
    };
  }, [userId, t, formatMoney]);

  useEffect(() => {
    lastEventId.current = null;
    const socket = getSocket();

    const handleEvent = (event: LotEventMessage) => {
      if (event.lotId !== lotId) return;
      if (lastEventId.current !== null && event.eventId <= lastEventId.current) return;
      lastEventId.current = event.eventId;

      const notice = applyLotEvent({ queryClient, event, userId: userRef.current });
      if (notice) notify.current(notice);
    };

    const refetchLot = () => {
      void queryClient.invalidateQueries({ queryKey: lotKeys.detail(lotId) });
      void queryClient.invalidateQueries({ queryKey: lotKeys.bids(lotId) });
    };

    const join = () => {
      const isFirstJoin = lastEventId.current === null;

      socket
        .timeout(SOCKET_ACK_TIMEOUT_MS)
        .emit(
          SocketEvent.LOT_JOIN,
          { lotId, lastEventId: lastEventId.current },
          (error: Error | null, ack: JoinLotAck) => {
            if (error || !ack.ok) return;

            if (isFirstJoin || ack.resync) {
              lastEventId.current = ack.latestEventId;
              refetchLot();
              return;
            }

            ack.events.forEach(handleEvent);
          },
        );
    };

    socket.on(SocketEvent.LOT_EVENT, handleEvent);
    socket.on("connect", join);
    if (socket.connected) join();

    return () => {
      socket.off(SocketEvent.LOT_EVENT, handleEvent);
      socket.off("connect", join);
      if (socket.connected) socket.emit(SocketEvent.LOT_LEAVE, { lotId });
    };
  }, [lotId, queryClient]);
}

"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  approveLot,
  fetchModerationQueue,
  fetchPrivateLotImage,
  rejectLot,
} from "@/entities/lot/api/lot-api";
import type { LotDetails } from "@/entities/lot";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";

function ModerationCard({
  lot,
  onChanged,
}: {
  lot: LotDetails;
  onChanged: () => void;
}) {
  const t = useTranslations("moderation");
  const locale = useLocale();
  const errorMessage = useApiErrorMessage();
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const image = lot.images[0];
    if (!image) return;

    const controller = new AbortController();
    let objectUrl: string | null = null;
    void fetchPrivateLotImage(image.id, "thumbnail", controller.signal)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        setCoverUrl(objectUrl);
      })
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(errorMessage(requestError));
      });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [errorMessage, lot.images]);

  const approve = async () => {
    setPending(true);
    setError(null);
    try {
      await approveLot(lot.id);
      onChanged();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setPending(false);
    }
  };

  const reject = async () => {
    if (reason.trim().length < 3) return;
    setPending(true);
    setError(null);
    try {
      await rejectLot(lot.id, reason.trim());
      onChanged();
    } catch (requestError) {
      setError(errorMessage(requestError));
    } finally {
      setPending(false);
    }
  };

  const dateFormatter = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <article className="grid overflow-hidden rounded-2xl border bg-card md:grid-cols-[280px_minmax(0,1fr)]">
      <div className="aspect-video min-h-48 bg-muted md:aspect-auto">
        {coverUrl ? (
          <Image
            src={coverUrl}
            alt=""
            width={560}
            height={315}
            unoptimized
            className="h-full w-full object-cover"
          />
        ) : null}
      </div>

      <div className="grid content-between gap-5 p-5">
        <div className="grid gap-4">
          <div>
            <p className="text-xs text-muted-foreground">{t("proposal")}</p>
            <h2 className="font-display text-xl font-semibold">{lot.title}</h2>
          </div>
          <p className="whitespace-pre-wrap text-sm text-muted-foreground">
            {lot.description || t("noDescription")}
          </p>
          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-muted-foreground">{t("category")}</dt>
              <dd>{locale === "uk" ? lot.category?.nameUk : lot.category?.nameEn}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("seller")}</dt>
              <dd>{lot.seller.username}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("startPrice")}</dt>
              <dd>{lot.startPrice?.toLocaleString(locale)} грн</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("minStep")}</dt>
              <dd>{lot.minStep?.toLocaleString(locale)} грн</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("startsAt")}</dt>
              <dd>{lot.startsAt ? dateFormatter.format(new Date(lot.startsAt)) : "-"}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">{t("endsAt")}</dt>
              <dd>{lot.endsAt ? dateFormatter.format(new Date(lot.endsAt)) : "-"}</dd>
            </div>
          </dl>

          {rejecting ? (
            <div className="grid gap-2">
              <label htmlFor={`reject-reason-${lot.id}`} className="text-sm font-medium">
                {t("reason")}
              </label>
              <textarea
                id={`reject-reason-${lot.id}`}
                rows={3}
                maxLength={500}
                value={reason}
                disabled={pending}
                onChange={(event) => setReason(event.target.value)}
                className="w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              {reason.length > 0 && reason.trim().length < 3 ? (
                <p className="text-xs text-destructive">{t("reasonMin")}</p>
              ) : null}
            </div>
          ) : null}
        </div>

        {error ? (
          <p role="alert" className="text-sm text-destructive">{error}</p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2">
          {rejecting ? (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => {
                  setRejecting(false);
                  setReason("");
                }}
              >
                {t("cancel")}
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={pending || reason.trim().length < 3}
                onClick={() => void reject()}
              >
                {pending ? t("rejecting") : t("confirmReject")}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={() => setRejecting(true)}
              >
                {t("reject")}
              </Button>
              <Button type="button" disabled={pending} onClick={() => void approve()}>
                {pending ? t("approving") : t("approve")}
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function ModerationScreen() {
  const t = useTranslations("moderation");
  const queue = useQuery({
    queryKey: ["admin", "lots", "moderation"],
    queryFn: ({ signal }) =>
      fetchModerationQueue().catch((error) => {
        if (signal.aborted) throw error;
        throw error;
      }),
  });

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 sm:px-6">
      <header className="grid gap-2">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <p className="text-sm text-muted-foreground">{t("description")}</p>
      </header>

      {queue.isPending ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : queue.isError ? (
        <div role="alert" className="grid gap-3 rounded-2xl border px-6 py-12 text-center">
          <p className="font-semibold">{t("loadError")}</p>
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => void queue.refetch()}>
              {t("retry")}
            </Button>
          </div>
        </div>
      ) : queue.data.length === 0 ? (
        <div className="grid gap-2 rounded-2xl border border-dashed px-6 py-16 text-center">
          <p className="font-semibold">{t("empty")}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {queue.data.map((lot) => (
            <ModerationCard
              key={lot.id}
              lot={lot}
              onChanged={() => void queue.refetch()}
            />
          ))}
        </div>
      )}
    </div>
  );
}

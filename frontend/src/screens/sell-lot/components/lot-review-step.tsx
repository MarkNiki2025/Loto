"use client";

import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  fetchOwnedLot,
  fetchPrivateLotImage,
  submitLot,
} from "@/entities/lot/api/lot-api";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";

type Props = {
  hidden: boolean;
  lotId: number;
};

export function LotReviewStep({ hidden, lotId }: Props) {
  const t = useTranslations("sellWizard.review");
  const locale = useLocale();
  const router = useRouter();
  const errorMessage = useApiErrorMessage();
  const lotQuery = useQuery({
    queryKey: ["lot", "owned", lotId],
    queryFn: ({ signal }) => fetchOwnedLot(lotId, signal),
  });
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [imageError, setImageError] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const refetchLot = lotQuery.refetch;

  useEffect(() => {
    if (!hidden) void refetchLot();
  }, [hidden, refetchLot]);

  useEffect(() => {
    if (!lotQuery.data?.images.length) {
      return;
    }

    const controller = new AbortController();
    let urls: string[] = [];

    void Promise.all(
      lotQuery.data.images.map((image) =>
        fetchPrivateLotImage(image.id, "thumbnail", controller.signal)
          .then((blob) => URL.createObjectURL(blob)),
      ),
    )
      .then((createdUrls) => {
        urls = createdUrls;
        setImageUrls(createdUrls);
        setImageError(false);
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setImageError(true);
          setSubmitError(errorMessage(error));
        }
      });

    return () => {
      controller.abort();
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [errorMessage, lotQuery.data?.images]);

  const submit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await submitLot(lotId);
      router.replace("/lots");
    } catch (error) {
      setSubmitError(errorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const lot = lotQuery.data;
  const dateFormatter = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div hidden={hidden} className="grid gap-5">
      {lotQuery.isPending ? (
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      ) : lotQuery.isError ? (
        <div role="alert" className="grid gap-3">
          <p className="text-sm text-destructive">{t("loadError")}</p>
          <Button type="button" variant="outline" onClick={() => void lotQuery.refetch()}>
            {t("retry")}
          </Button>
        </div>
      ) : lot ? (
        <>
          <h3 className="font-display text-xl font-semibold">{t("title")}</h3>

          {lot.images.length && imageUrls.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {imageUrls.map((url, index) => (
                <Image
                  key={lot.images[index]?.id ?? url}
                  src={url}
                  alt=""
                  width={400}
                  height={225}
                  unoptimized
                  className="aspect-video w-full rounded-lg object-cover"
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              {imageError ? t("loadError") : t("noPhotos")}
            </p>
          )}

          <div className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="text-xs text-muted-foreground">{t("title")}</p>
              <p className="font-semibold">{lot.title}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("category")}</p>
              <p>{locale === "uk" ? lot.category?.nameUk : lot.category?.nameEn}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("description")}</p>
              <p className="whitespace-pre-wrap">{lot.description || t("noDescription")}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("startPrice")}</p>
              <p>{lot.startPrice?.toLocaleString(locale)} грн</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("minStep")}</p>
              <p>{lot.minStep?.toLocaleString(locale)} грн</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("startsAt")}</p>
              <p>{lot.startsAt ? dateFormatter.format(new Date(lot.startsAt)) : "-"}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">{t("endsAt")}</p>
              <p>{lot.endsAt ? dateFormatter.format(new Date(lot.endsAt)) : "-"}</p>
            </div>
          </div>

          {submitError ? (
            <p role="alert" className="text-sm text-destructive">{submitError}</p>
          ) : null}

          <div className="flex justify-end">
            <Button type="button" disabled={submitting} onClick={() => void submit()}>
              {submitting ? t("submitting") : t("submit")}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}

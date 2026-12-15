"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { lotImageQueryOptions } from "@/entities/lot";

type Props = {
  imageId: string;
  alt: string;
  access?: "public" | "private";
  className?: string;
};

export function LotPhoto({
  imageId,
  alt,
  access = "public",
  className,
}: Props) {
  const t = useTranslations("lot");
  const { data: blob, isError } = useQuery(
    lotImageQueryOptions(imageId, "thumbnail", access),
  );
  const [objectUrl, setObjectUrl] = useState<{ blob: Blob; url: string } | null>(null);

  useEffect(() => {
    if (!blob) return;

    let active = true;
    let url: string | null = null;

    void Promise.resolve().then(() => {
      if (!active) return;
      url = URL.createObjectURL(blob);
      setObjectUrl({ blob, url });
    });

    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [blob]);

  const src = objectUrl && objectUrl.blob === blob ? objectUrl.url : null;
  if (isError) {
    return (
      <span
        role="alert"
        className="absolute inset-0 z-10 grid place-items-center bg-background/80 p-3 text-center text-xs text-destructive"
      >
        {t("imageLoadError")}
      </span>
    );
  }
  if (!src) return null;

  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized
      sizes="(max-width: 768px) 100vw, 50vw"
      className={className}
    />
  );
}

"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  deleteLotImage,
  reorderLotImages,
  uploadLotImages,
} from "@/entities/lot/api/lot-api";
import { useApiErrorMessage } from "@/shared/lib/hooks/use-api-error-message";

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

type LotPhoto = { id: string; file: File; previewUrl: string };
type QueuedPhoto = { key: string; file: File; previewUrl: string };
type LotPhotosStepProps = {
  hidden: boolean;
  lotId: number;
  onReadyChange: (ready: boolean) => void;
};

export function LotPhotosStep({
  hidden,
  lotId,
  onReadyChange,
}: LotPhotosStepProps) {
  const t = useTranslations("sellWizard.photos");
  const errorMessage = useApiErrorMessage();
  const [photos, setPhotos] = useState<LotPhoto[]>([]);
  const [queue, setQueue] = useState<QueuedPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const previewUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      previewUrls.current.forEach((previewUrl) => URL.revokeObjectURL(previewUrl));
      previewUrls.current.clear();
    },
    [],
  );

  const createPreview = (file: File) => {
    const previewUrl = URL.createObjectURL(file);
    previewUrls.current.add(previewUrl);
    return previewUrl;
  };
  const releasePreview = (previewUrl: string) => {
    URL.revokeObjectURL(previewUrl);
    previewUrls.current.delete(previewUrl);
  };

  const selectFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    const available = MAX_IMAGES - photos.length - queue.length;
    const nextQueue: QueuedPhoto[] = [];
    let hasInvalidFiles = files.length > available;

    for (const file of files.slice(0, Math.max(available, 0))) {
      if (!ALLOWED_TYPES.has(file.type)) {
        hasInvalidFiles = true;
      } else if (file.size > MAX_FILE_SIZE) {
        hasInvalidFiles = true;
      } else {
        nextQueue.push({
          key: crypto.randomUUID(),
          file,
          previewUrl: createPreview(file),
        });
      }
    }

    if (nextQueue.length) {
      setQueue((current) => [...current, ...nextQueue]);
      onReadyChange(false);
    }
    setError(hasInvalidFiles ? t("invalidFiles") : null);
  };

  const removeQueuedPhoto = (photo: QueuedPhoto) => {
    setQueue((current) => current.filter(({ key }) => key !== photo.key));
    releasePreview(photo.previewUrl);
    if (queue.length === 1) onReadyChange(photos.length > 0);
  };

  const uploadQueuedPhotos = async () => {
    if (!queue.length || busy) return;
    setBusy(true);
    setError(null);
    onReadyChange(false);
    try {
      const { images } = await uploadLotImages(
        lotId,
        queue.map(({ file }) => file),
      );
      if (images.length !== queue.length) {
        throw new Error("Uploaded image count does not match the queue");
      }
      setPhotos((current) => [
        ...current,
        ...queue.map((photo, index) => ({
          ...photo,
          id: images[index].id,
        })),
      ]);
      setQueue([]);
      onReadyChange(images.length > 0 || photos.length > 0);
    } catch (uploadError) {
      setError(errorMessage(uploadError));
    } finally {
      setBusy(false);
    }
  };

  const removePhoto = async (photo: LotPhoto) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    onReadyChange(false);
    let deleted = false;
    try {
      await deleteLotImage(lotId, photo.id);
      setPhotos((current) => current.filter(({ id }) => id !== photo.id));
      releasePreview(photo.previewUrl);
      deleted = true;
    } catch (deleteError) {
      setError(errorMessage(deleteError));
    } finally {
      setBusy(false);
      onReadyChange(queue.length === 0 && photos.length - Number(deleted) > 0);
    }
  };

  const movePhoto = async (index: number, offset: -1 | 1) => {
    if (busy || queue.length) return;
    const reordered = [...photos];
    [reordered[index], reordered[index + offset]] = [
      reordered[index + offset],
      reordered[index],
    ];
    setBusy(true);
    setError(null);
    onReadyChange(false);
    try {
      await reorderLotImages(
        lotId,
        reordered.map(({ id }) => id),
      );
      setPhotos(reordered);
    } catch (reorderError) {
      setError(errorMessage(reorderError));
    } finally {
      setBusy(false);
      onReadyChange(queue.length === 0 && photos.length > 0);
    }
  };

  return (
    <div hidden={hidden} className="grid gap-5">
      <p className="text-sm text-muted-foreground">{t("hint")}</p>
      <label htmlFor="lot-photo-files" className="text-sm font-medium">
        {t("select")}
      </label>
      <Input
        id="lot-photo-files"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={busy || photos.length + queue.length >= MAX_IMAGES}
        aria-label={t("select")}
        onChange={selectFiles}
      />
      <p className="text-xs text-muted-foreground">{photos.length + queue.length}/{MAX_IMAGES}</p>

      {photos.length ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo, index) => (
            <article key={photo.id} className="grid gap-2 rounded-xl border p-3">
              <Image src={photo.previewUrl} alt="" width={400} height={225} unoptimized
                className="aspect-video w-full rounded-lg object-cover" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                {index === 0 ? (
                  <span className="text-sm font-medium text-gold">{t("cover")}</span>
                ) : null}
                <div className="ml-auto flex gap-2">
                  <Button type="button" size="sm" variant="outline"
                    disabled={busy || queue.length > 0 || index === 0}
                    onClick={() => void movePhoto(index, -1)}>{t("moveUp")}</Button>
                  <Button type="button" size="sm" variant="outline"
                    disabled={busy || queue.length > 0 || index === photos.length - 1}
                    onClick={() => void movePhoto(index, 1)}>{t("moveDown")}</Button>
                  <Button type="button" size="sm" variant="outline" disabled={busy}
                    onClick={() => void removePhoto(photo)}>{t("remove")}</Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {queue.length ? (
        <div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {queue.map((photo) => (
              <article key={photo.key} className="grid gap-2 rounded-xl border p-3">
                <Image src={photo.previewUrl} alt="" width={400} height={225} unoptimized
                  className="aspect-video w-full rounded-lg object-cover" />
                <Button type="button" size="sm" variant="outline" disabled={busy}
                  onClick={() => removeQueuedPhoto(photo)}>{t("remove")}</Button>
              </article>
            ))}
          </div>
          <Button type="button" disabled={busy}
            onClick={() => void uploadQueuedPhotos()}>
            {busy ? t("uploading") : t("upload")}
          </Button>
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { LotScreen, LotScreenSkeleton } from "@/screens/lot";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("lot");
  return { title: t("metaTitle") };
}

export default function LotPage() {
  return (
    <Suspense fallback={<LotScreenSkeleton />}>
      <LotScreen />
    </Suspense>
  );
}

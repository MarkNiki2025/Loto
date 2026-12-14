import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { CatalogScreen } from "@/screens/catalog";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("catalog") };
}

export default function LotsPage() {
  return <CatalogScreen />;
}

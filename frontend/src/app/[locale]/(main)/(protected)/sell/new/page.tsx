import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlaceholderScreen } from "@/screens/placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("sell") };
}

export default function SellNewPage() {
  return <PlaceholderScreen titleKey="sell" />;
}

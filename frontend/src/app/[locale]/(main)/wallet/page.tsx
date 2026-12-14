import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlaceholderScreen } from "@/screens/placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("wallet") };
}

export default function WalletPage() {
  return <PlaceholderScreen titleKey="wallet" />;
}

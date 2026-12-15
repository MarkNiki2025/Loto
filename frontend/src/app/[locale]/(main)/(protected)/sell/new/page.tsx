import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthGuard } from "@/features/auth";
import { SellLotScreen } from "@/screens/sell-lot/components/sell-lot-screen";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("sell") };
}

export default function SellNewPage() {
  return (
    <AuthGuard>
      <SellLotScreen />
    </AuthGuard>
  );
}

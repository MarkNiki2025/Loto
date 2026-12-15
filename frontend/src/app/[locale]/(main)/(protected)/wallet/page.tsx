import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthGuard } from "@/features/auth";
import { WalletScreen } from "@/screens/wallet";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("wallet") };
}

export default function WalletPage() {
  return (
    <AuthGuard>
      <WalletScreen />
    </AuthGuard>
  );
}

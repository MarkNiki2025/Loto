import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthGuard } from "@/features/auth";
import { MyBidsScreen } from "@/screens/my-bids";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("myBids") };
}

export default function MyBidsPage() {
  return (
    <AuthGuard>
      <MyBidsScreen />
    </AuthGuard>
  );
}

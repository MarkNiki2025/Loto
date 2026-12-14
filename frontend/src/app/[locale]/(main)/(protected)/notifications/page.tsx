import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AuthGuard } from "@/features/auth";
import { PlaceholderScreen } from "@/screens/placeholder";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("notifications") };
}

export default function NotificationsPage() {
  return (
    <AuthGuard>
      <PlaceholderScreen titleKey="notifications" />
    </AuthGuard>
  );
}

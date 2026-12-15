import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ModerationScreen } from "@/screens/moderation";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("nav");
  return { title: t("moderation") };
}

export default function ModerationPage() {
  return <ModerationScreen />;
}

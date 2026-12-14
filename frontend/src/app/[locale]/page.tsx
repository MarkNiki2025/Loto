import { useTranslations } from "next-intl";
import { SessionPanel } from "@/features/auth";
import { AuthHeader } from "@/widgets/auth-header";

export default function HomePage() {
  const t = useTranslations("HomePage");

  return (
    <>
      <AuthHeader />
      <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <SessionPanel />
      </main>
    </>
  );
}

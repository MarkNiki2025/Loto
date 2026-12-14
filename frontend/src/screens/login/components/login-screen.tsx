import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { AuthFormSkeleton, GuestGuard, LoginForm } from "@/features/auth";
import { Link } from "@/i18n/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/card";

export function LoginScreen() {
  const t = useTranslations("auth.login");

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<AuthFormSkeleton fields={2} />}>
          <GuestGuard>
            <LoginForm />
          </GuestGuard>
        </Suspense>
      </CardContent>
      <CardFooter className="justify-center gap-1 text-sm text-muted-foreground">
        {t("noAccount")}
        <Link href="/register" className="font-medium text-foreground underline-offset-4 hover:underline">
          {t("registerLink")}
        </Link>
      </CardFooter>
    </Card>
  );
}

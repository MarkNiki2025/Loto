import { useTranslations } from "next-intl";
import { Suspense } from "react";
import { AuthFormSkeleton, GuestGuard, RegisterForm } from "@/features/auth";
import { Link } from "@/i18n/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/card";

export function RegisterScreen() {
  const t = useTranslations("auth.register");

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>{t("title")}</CardTitle>
        <CardDescription>{t("description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense fallback={<AuthFormSkeleton fields={4} />}>
          <GuestGuard>
            <RegisterForm />
          </GuestGuard>
        </Suspense>
      </CardContent>
      <CardFooter className="justify-center gap-1 text-sm text-muted-foreground">
        {t("hasAccount")}
        <Link href="/login" className="font-medium text-foreground underline-offset-4 hover:underline">
          {t("loginLink")}
        </Link>
      </CardFooter>
    </Card>
  );
}

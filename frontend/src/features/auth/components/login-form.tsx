"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Field, fieldErrorId } from "@/components/ui/field";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/ui/input";
import { useLogin } from "../api/use-login";
import { applyApiError } from "../lib/apply-api-error";
import type { Translate } from "../types/type";
import { SubmitButton } from "./submit-button";

const createLoginSchema = (t: Translate) =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, t("required"))
      .max(254, t("maxLength", { max: 254 }))
      .pipe(z.email(t("email"))),
    password: z
      .string()
      .min(1, t("required"))
      .max(128, t("maxLength", { max: 128 })),
  });

type LoginValues = z.infer<ReturnType<typeof createLoginSchema>>;

const LOGIN_FIELDS = ["email", "password"] as const;

export function LoginForm() {
  const t = useTranslations("auth.login");
  const tValidation = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const login = useLogin();

  const schema = useMemo(() => createLoginSchema(tValidation), [tValidation]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = handleSubmit((values) =>
    login.mutateAsync(values).catch((error: unknown) =>
      applyApiError({
        error,
        fields: LOGIN_FIELDS,
        setError,
        tValidation,
        tErrors,
      }),
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <FormAlert message={errors.root?.server?.message} />

      <Field id="email" label={t("email")} error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          autoFocus
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? fieldErrorId("email") : undefined}
          {...register("email")}
        />
      </Field>

      <Field id="password" label={t("password")} error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          aria-describedby={errors.password ? fieldErrorId("password") : undefined}
          {...register("password")}
        />
      </Field>

      <SubmitButton pending={login.isPending}>{t("submit")}</SubmitButton>
    </form>
  );
}

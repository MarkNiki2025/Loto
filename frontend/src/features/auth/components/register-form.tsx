"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useLocale, useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import type { UserLocale } from "@/entities/user";
import { cn } from "@/shared/lib/utils";
import { Field, fieldErrorId, fieldHintId } from "@/components/ui/field";
import { FormAlert } from "@/components/form-alert";
import { Input } from "@/components/ui/input";
import { useRegister } from "../api/use-register";
import { REGISTRABLE_ROLES } from "../constants/auth.constants";
import { applyApiError } from "../lib/apply-api-error";
import type { Translate } from "../types/type";
import { SubmitButton } from "./submit-button";

const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;

const createRegisterSchema = (t: Translate) =>
  z.object({
    email: z
      .string()
      .trim()
      .min(1, t("required"))
      .max(254, t("maxLength", { max: 254 }))
      .pipe(z.email(t("email"))),
    username: z
      .string()
      .trim()
      .min(3, t("minLength", { min: 3 }))
      .max(32, t("maxLength", { max: 32 }))
      .regex(USERNAME_PATTERN, t("username")),
    password: z
      .string()
      .min(8, t("minLength", { min: 8 }))
      .max(128, t("maxLength", { max: 128 })),
    role: z.enum(REGISTRABLE_ROLES),
  });

type RegisterValues = z.infer<ReturnType<typeof createRegisterSchema>>;

const REGISTER_FIELDS = ["email", "username", "password", "role"] as const;

const describedBy = (id: string, hasError: boolean) =>
  hasError ? fieldErrorId(id) : fieldHintId(id);

export function RegisterForm() {
  const t = useTranslations("auth.register");
  const tValidation = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const locale = useLocale() as UserLocale;
  const registerUser = useRegister();

  const schema = useMemo(() => createRegisterSchema(tValidation), [tValidation]);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    defaultValues: { email: "", username: "", password: "", role: "BIDDER" },
  });

  const onSubmit = handleSubmit((values) =>
    registerUser.mutateAsync({ ...values, locale }).catch((error: unknown) =>
      applyApiError({
        error,
        fields: REGISTER_FIELDS,
        setError,
        tValidation,
        tErrors,
      }),
    ),
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4">
      <FormAlert message={errors.root?.server?.message} />

      <fieldset className="grid gap-3">
        <legend className="mb-2 text-sm font-medium">{t("role.label")}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {REGISTRABLE_ROLES.map((role) => (
            <label
              key={role}
              className={cn(
                "flex cursor-pointer flex-col gap-1 rounded-xl border p-4 transition-colors",
                "hover:bg-muted/50 has-checked:border-primary has-checked:bg-muted/60",
                "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              )}
            >
              <input type="radio" value={role} className="sr-only" {...register("role")} />
              <span className="font-medium">{t(`role.${role}.title`)}</span>
              <span className="text-sm text-muted-foreground">
                {t(`role.${role}.description`)}
              </span>
            </label>
          ))}
        </div>
        {errors.role ? (
          <p className="text-sm text-destructive">{errors.role.message}</p>
        ) : null}
      </fieldset>

      <Field id="email" label={t("email")} error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? fieldErrorId("email") : undefined}
          {...register("email")}
        />
      </Field>

      <Field
        id="username"
        label={t("username")}
        hint={t("usernameHint")}
        error={errors.username?.message}
      >
        <Input
          id="username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={!!errors.username}
          aria-describedby={describedBy("username", !!errors.username)}
          {...register("username")}
        />
      </Field>

      <Field
        id="password"
        label={t("password")}
        hint={t("passwordHint")}
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          aria-describedby={describedBy("password", !!errors.password)}
          {...register("password")}
        />
      </Field>

      <SubmitButton pending={registerUser.isPending}>{t("submit")}</SubmitButton>
    </form>
  );
}

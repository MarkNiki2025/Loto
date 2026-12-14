import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import type { UserLocale, UserRole } from "@/entities/user";
import type { REGISTRABLE_ROLES } from "../constants/auth.constants";

export type Translate = (
  key: string,
  values?: Record<string, string | number>,
) => string;

export type TranslateWithHas = Translate & { has: (key: string) => boolean };

export type LoginPayload = {
  email: string;
  password: string;
};

export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];

export type RegisterPayload = {
  email: string;
  username: string;
  password: string;
  role: RegistrableRole;
  locale: UserLocale;
};

export type ApplyApiErrorOptions<T extends FieldValues> = {
  error: unknown;
  fields: readonly Path<T>[];
  setError: UseFormSetError<T>;
  tValidation: TranslateWithHas;
  tErrors: TranslateWithHas;
};

export type FormAlertProps = {
  message?: string;
};

export type SubmitButtonProps = {
  pending: boolean;
  children: React.ReactNode;
};

export type RoleGuardProps = {
  roles: readonly UserRole[];
  children: React.ReactNode;
};

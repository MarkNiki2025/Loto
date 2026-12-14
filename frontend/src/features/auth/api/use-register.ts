import { useMutation } from "@tanstack/react-query";
import {
  useSessionStore,
  type AuthResponse,
  type UserLocale,
} from "@/entities/user";
import { request } from "@/shared/api";

export const REGISTRABLE_ROLES = ["BIDDER", "SELLER"] as const;

export type RegistrableRole = (typeof REGISTRABLE_ROLES)[number];

export type RegisterPayload = {
  email: string;
  username: string;
  password: string;
  role: RegistrableRole;
  locale: UserLocale;
};

export function useRegister() {
  const setSession = useSessionStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: RegisterPayload) =>
      request<AuthResponse>("/auth/register", {
        method: "POST",
        body: payload,
        auth: false,
      }),
    onSuccess: setSession,
  });
}

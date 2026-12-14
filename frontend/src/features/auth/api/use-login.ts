import { useMutation } from "@tanstack/react-query";
import { useSessionStore, type AuthResponse } from "@/entities/user";
import { request } from "@/shared/api";

export type LoginPayload = {
  email: string;
  password: string;
};

export function useLogin() {
  const setSession = useSessionStore((state) => state.setSession);

  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      request<AuthResponse>("/auth/login", {
        method: "POST",
        body: payload,
        auth: false,
      }),
    onSuccess: setSession,
  });
}

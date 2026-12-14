import { useMutation } from "@tanstack/react-query";
import { useSessionStore, type AuthResponse } from "@/entities/user";
import { request } from "@/shared/api";
import type { RegisterPayload } from "../types/type";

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

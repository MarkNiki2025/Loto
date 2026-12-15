import { configureAuth, request } from "@/shared/api";
import { useSessionStore } from "../model/session-store";
import type { AuthResponse, User, UserLocale } from "../types/type";

let pendingRefresh: Promise<string | null> | null = null;

export function refreshSession(): Promise<string | null> {
  pendingRefresh ??= request<AuthResponse>("/auth/refresh", {
    method: "POST",
    auth: false,
  })
    .then((response) => {
      useSessionStore.getState().setSession(response);
      return response.accessToken;
    })
    .catch(() => {
      useSessionStore.getState().clear();
      return null;
    })
    .finally(() => {
      pendingRefresh = null;
    });

  return pendingRefresh;
}

export function connectSessionToApi() {
  configureAuth({
    getAccessToken: () => useSessionStore.getState().accessToken,
    refreshAccessToken: refreshSession,
  });
}

export async function logout(): Promise<void> {
  try {
    await request<void>("/auth/logout", { method: "POST", auth: false });
  } finally {
    useSessionStore.getState().clear();
  }
}

export async function updateUserLocale(locale: UserLocale): Promise<User> {
  const user = await request<User>("/users/me/locale", {
    method: "PATCH",
    body: { locale },
  });
  useSessionStore.getState().setUser(user);
  return user;
}

export async function becomeSeller(): Promise<User> {
  const user = await request<User>("/users/me/become-seller", {
    method: "POST",
  });
  useSessionStore.getState().setUser(user);
  return user;
}

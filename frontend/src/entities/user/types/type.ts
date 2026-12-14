import type { USER_ROLES } from "../constants/user.constants";

export type UserRole = (typeof USER_ROLES)[number];

export type UserLocale = "uk" | "en";

export type User = {
  id: string;
  email: string;
  username: string;
  role: UserRole;
  locale: UserLocale;
};

export type AuthResponse = {
  accessToken: string;
  user: User;
};

export type SessionStatus = "idle" | "loading" | "authenticated" | "guest";

export type SessionState = {
  status: SessionStatus;
  accessToken: string | null;
  user: User | null;
  setSession: (response: AuthResponse) => void;
  setUser: (user: User) => void;
  setStatus: (status: SessionStatus) => void;
  clear: () => void;
};

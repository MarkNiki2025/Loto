export const USER_ROLES = ["BIDDER", "SELLER", "ADMIN"] as const;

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

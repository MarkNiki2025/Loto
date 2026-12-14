export type Theme = "light" | "dark" | "system";

export type ResolvedTheme = "light" | "dark";

export type ThemeState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

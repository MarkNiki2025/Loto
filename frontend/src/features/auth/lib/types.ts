export type Translate = (
  key: string,
  values?: Record<string, string | number>,
) => string;

export type TranslateWithHas = Translate & { has: (key: string) => boolean };

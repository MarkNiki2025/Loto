"use client";

import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Input } from "@/shared/components/input";

const DEBOUNCE_MS = 350;

type SearchInputProps = {
  value?: string;
  onChange: (value: string | undefined) => void;
};

export function SearchInput({ value = "", onChange }: SearchInputProps) {
  const t = useTranslations("catalog");
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [prevValue, setPrevValue] = useState(value);

  if (value !== prevValue) {
    setPrevValue(value);
    if (value !== sent) {
      setSent(value);
      setText(value);
    }
  }

  useEffect(() => {
    const trimmed = text.trim();
    if (trimmed === sent) return;

    const timeout = setTimeout(() => {
      setSent(trimmed);
      onChange(trimmed || undefined);
    }, DEBOUNCE_MS);

    return () => clearTimeout(timeout);
  }, [text, sent, onChange]);

  return (
    <div className="relative flex-1">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <Input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={t("searchPlaceholder")}
        aria-label={t("searchPlaceholder")}
        maxLength={100}
        className="h-10 bg-card pl-9"
      />
    </div>
  );
}

"use client";

import { Popover } from "@base-ui/react/popover";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Button, buttonVariants } from "@/shared/components/button";
import { Field } from "@/shared/components/field";
import { Input } from "@/shared/components/input";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";

type PriceRange = { minPrice?: number; maxPrice?: number };

type PriceFilterProps = PriceRange & {
  onChange: (range: PriceRange) => void;
};

const toNumber = (value: string) => {
  const digits = value.replace(/\D/g, "");
  return digits ? Number(digits) : undefined;
};

export function PriceFilter({ minPrice, maxPrice, onChange }: PriceFilterProps) {
  const t = useTranslations("catalog.price");
  const formatMoney = useFormatMoney();
  const [open, setOpen] = useState(false);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");

  const handleOpenChange = (next: boolean) => {
    if (next) {
      setMin(minPrice?.toString() ?? "");
      setMax(maxPrice?.toString() ?? "");
    }
    setOpen(next);
  };

  const minValue = toNumber(min);
  const maxValue = toNumber(max);
  const isInvalid =
    minValue !== undefined && maxValue !== undefined && minValue > maxValue;
  const isActive = minPrice !== undefined || maxPrice !== undefined;

  const label = isActive
    ? [minPrice, maxPrice].map((value) => (value === undefined ? "…" : formatMoney(value))).join(" – ")
    : t("label");

  const apply = () => {
    onChange({ minPrice: minValue, maxPrice: maxValue });
    setOpen(false);
  };

  const reset = () => {
    onChange({ minPrice: undefined, maxPrice: undefined });
    setOpen(false);
  };

  return (
    <Popover.Root open={open} onOpenChange={handleOpenChange}>
      <Popover.Trigger
        className={cn(
          buttonVariants({ variant: "outline" }),
          "h-10 bg-card px-3.5",
          isActive && "border-gold/70 text-gold",
        )}
      >
        {label}
        <ChevronDown aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={8} align="end">
          <Popover.Popup className="w-72 rounded-xl border bg-popover p-4 text-popover-foreground shadow-lg outline-none">
            <Popover.Title className="mb-3 text-sm font-semibold">{t("title")}</Popover.Title>
            <form
              className="grid gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                if (!isInvalid) apply();
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <Field id="price-min" label={t("min")}>
                  <Input
                    id="price-min"
                    inputMode="numeric"
                    value={min}
                    onChange={(event) => setMin(event.target.value.replace(/\D/g, ""))}
                    placeholder="0"
                  />
                </Field>
                <Field id="price-max" label={t("max")}>
                  <Input
                    id="price-max"
                    inputMode="numeric"
                    value={max}
                    onChange={(event) => setMax(event.target.value.replace(/\D/g, ""))}
                    aria-invalid={isInvalid}
                    placeholder="∞"
                  />
                </Field>
              </div>
              {isInvalid ? <p className="text-sm text-destructive">{t("invalidRange")}</p> : null}
              <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={reset}>
                  {t("reset")}
                </Button>
                <Button type="submit" disabled={isInvalid}>
                  {t("apply")}
                </Button>
              </div>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

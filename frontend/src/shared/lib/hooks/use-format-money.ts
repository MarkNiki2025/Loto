"use client";

import { useFormatter } from "next-intl";
import { useCallback } from "react";

export function useFormatMoney() {
  const format = useFormatter();

  return useCallback(
    (amount: number) =>
      format.number(amount, {
        style: "currency",
        currency: "UAH",
        maximumFractionDigits: 0,
      }),
    [format],
  );
}

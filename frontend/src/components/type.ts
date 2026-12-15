import type { LotCardData, LotStatus } from "@/entities/lot";

export type LotCardProps = {
  lot: LotCardData;
  onIntent?: (id: number) => void;
};

export type LotTimerProps = {
  target: string;
  className?: string;
};

export type LotStatusBadgeProps = {
  status: LotStatus;
};

export type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
};

export type FormAlertProps = {
  message?: string;
};

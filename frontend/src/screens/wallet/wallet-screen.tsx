"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useWalletDeposit,
  useWalletQuery,
  useWalletTransactionsQuery,
  type WalletTransaction,
  type WalletTransactionType,
} from "@/entities/wallet";
import { useCurrentUser } from "@/entities/user";
import { Link } from "@/i18n/navigation";
import { useFormatMoney } from "@/shared/lib/hooks/use-format-money";
import { cn } from "@/shared/lib/utils";

const QUICK_AMOUNTS = [500, 1_000, 5_000] as const;
const MAX_DEPOSIT = 1_000_000;

const TRANSACTION_LABELS = {
  DEPOSIT: "types.deposit",
  FREEZE: "types.freeze",
  UNFREEZE: "types.unfreeze",
  CHARGE: "types.charge",
  PAYOUT: "types.payout",
} as const satisfies Record<WalletTransactionType, string>;

function WalletLoading() {
  return (
    <div className="grid gap-6" aria-hidden="true" aria-busy="true">
      <div className="grid gap-4 sm:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Card key={index} className="gap-4 p-5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-8 w-36" />
          </Card>
        ))}
      </div>
      <Card className="gap-4 p-5">
        <Skeleton className="h-6 w-40" />
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-12 w-full" />
        ))}
      </Card>
    </div>
  );
}

function transactionSign(type: WalletTransactionType): "plus" | "minus" {
  return type === "DEPOSIT" || type === "UNFREEZE" || type === "PAYOUT"
    ? "plus"
    : "minus";
}

function TransactionRow({ transaction }: { transaction: WalletTransaction }) {
  const t = useTranslations("walletPage");
  const format = useFormatter();
  const formatMoney = useFormatMoney();
  const sign = transactionSign(transaction.type);

  return (
    <tr className="border-t">
      <td className="whitespace-nowrap px-4 py-4 text-sm text-muted-foreground">
        {format.dateTime(new Date(transaction.createdAt), {
          day: "2-digit",
          month: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
        })}
      </td>
      <td className="px-4 py-4 text-sm font-medium">
        {t(TRANSACTION_LABELS[transaction.type])}
      </td>
      <td className="max-w-64 px-4 py-4 text-sm">
        {transaction.lot ? (
          <Link
            href={`/lots/${transaction.lot.id}`}
            className="line-clamp-1 text-foreground underline-offset-4 hover:text-gold hover:underline"
          >
            {transaction.lot.title}
          </Link>
        ) : (
          <span className="text-muted-foreground">{t("noLot")}</span>
        )}
      </td>
      <td
        className={cn(
          "whitespace-nowrap px-4 py-4 text-right text-sm font-semibold tabular-nums",
          sign === "plus" ? "text-emerald-600 dark:text-emerald-400" : "",
        )}
      >
        {sign === "plus" ? "+" : "−"}
        {formatMoney(transaction.amount)}
      </td>
    </tr>
  );
}

export function WalletScreen() {
  const t = useTranslations("walletPage");
  const user = useCurrentUser();
  const {
    data: wallet,
    isPending: isWalletPending,
    isError: isWalletError,
    refetch: refetchWallet,
    hasWallet,
  } = useWalletQuery();
  const {
    data: transactionPages,
    isPending: areTransactionsPending,
    isError: areTransactionsError,
    refetch: refetchTransactions,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useWalletTransactionsQuery();
  const deposit = useWalletDeposit();
  const formatMoney = useFormatMoney();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [amount, setAmount] = useState(QUICK_AMOUNTS[1].toString());
  const [amountError, setAmountError] = useState<string | null>(null);
  const [depositError, setDepositError] = useState(false);
  const transactions = useMemo(
    () => transactionPages?.pages.flatMap((page) => page.items) ?? [],
    [transactionPages],
  );

  const chooseAmount = (value: number) => {
    setAmount(String(value));
    setAmountError(null);
  };

  const submitDeposit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = amount.trim();
    const parsedAmount = Number(normalized);
    if (!/^\d+$/.test(normalized) || !Number.isSafeInteger(parsedAmount)) {
      setAmountError(t("deposit.invalidAmount"));
      return;
    }
    if (parsedAmount < 1 || parsedAmount > MAX_DEPOSIT) {
      setAmountError(t("deposit.amountRange", { max: formatMoney(MAX_DEPOSIT) }));
      return;
    }

    setAmountError(null);
    setDepositError(false);
    try {
      await deposit.mutateAsync(parsedAmount);
      setDialogOpen(false);
      toast.success(t("deposit.success"));
    } catch {
      setDepositError(true);
    }
  };

  if (!hasWallet) {
    return (
      <section className="mx-auto grid w-full max-w-4xl gap-3 px-4 py-12 text-center sm:px-6">
        <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground">{t("unavailable")}</p>
      </section>
    );
  }

  const retryAll = () => {
    if (isWalletError) void refetchWallet();
    if (areTransactionsError) void refetchTransactions();
  };

  return (
    <section className="mx-auto grid w-full max-w-6xl flex-1 content-start gap-6 px-4 py-6 sm:px-6 sm:py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="font-display text-3xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>
        <Button type="button" onClick={() => setDialogOpen(true)}>
          <span aria-hidden>＋</span>
          {t("deposit.open")}
        </Button>
      </header>

      {isWalletPending ? (
        <WalletLoading />
      ) : isWalletError || !wallet ? (
        <Card className="items-center gap-3 p-8 text-center">
          <h2 className="text-lg font-semibold">{t("error.title")}</h2>
          <p className="text-sm text-muted-foreground">{t("error.description")}</p>
          <Button type="button" variant="outline" onClick={retryAll}>
            {t("error.retry")}
          </Button>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="gap-3 border-gold/30 bg-gold/5 p-5">
              <p className="text-sm text-muted-foreground">{t("balance")}</p>
              <p className="font-display text-3xl font-semibold tabular-nums">
                {formatMoney(wallet.balance)}
              </p>
            </Card>
            <Card className="gap-3 p-5">
              <p className="text-sm text-muted-foreground">{t("frozen")}</p>
              <p className="font-display text-3xl font-semibold tabular-nums">
                {formatMoney(wallet.frozen)}
              </p>
            </Card>
            <Card className="gap-3 p-5">
              <p className="text-sm text-muted-foreground">{t("available")}</p>
              <p className="font-display text-3xl font-semibold tabular-nums">
                {formatMoney(wallet.available)}
              </p>
            </Card>
          </div>

          <Card className="gap-0 overflow-hidden py-0">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-6">
              <h2 className="font-display text-xl font-semibold">{t("activity")}</h2>
              {user ? (
                <span className="text-sm text-muted-foreground">{user.username}</span>
              ) : null}
            </div>

            {areTransactionsPending ? (
              <div className="grid gap-3 px-5 pb-5 sm:px-6" aria-busy="true">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-12 w-full" />
                ))}
              </div>
            ) : areTransactionsError ? (
              <div className="grid justify-items-center gap-3 px-5 pb-6 text-center sm:px-6">
                <p className="text-sm text-muted-foreground">{t("transactions.error")}</p>
                <Button type="button" variant="outline" size="sm" onClick={retryAll}>
                  {t("error.retry")}
                </Button>
              </div>
            ) : transactions.length === 0 ? (
              <div className="grid justify-items-center gap-2 px-5 pb-8 text-center sm:px-6">
                <p className="font-medium">{t("transactions.emptyTitle")}</p>
                <p className="max-w-md text-sm text-muted-foreground">
                  {t("transactions.emptyDescription")}
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left">
                    <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-medium">{t("columns.date")}</th>
                        <th scope="col" className="px-4 py-3 font-medium">{t("columns.event")}</th>
                        <th scope="col" className="px-4 py-3 font-medium">{t("columns.lot")}</th>
                        <th scope="col" className="px-4 py-3 text-right font-medium">{t("columns.amount")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((transaction) => (
                        <TransactionRow key={transaction.id} transaction={transaction} />
                      ))}
                    </tbody>
                  </table>
                </div>
                {hasNextPage ? (
                  <div className="flex justify-center border-t p-4">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isFetchingNextPage}
                      onClick={() => void fetchNextPage()}
                    >
                      {isFetchingNextPage
                        ? t("transactions.loadingMore")
                        : t("transactions.loadMore")}
                    </Button>
                  </div>
                ) : null}
              </>
            )}
          </Card>
        </>
      )}

      <Dialog.Root
        open={dialogOpen}
        onOpenChange={(open) => {
          if (deposit.isPending) return;
          setDialogOpen(open);
          if (open) {
            setDepositError(false);
            setAmountError(null);
          }
        }}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/55 data-[open]:animate-in data-[open]:fade-in-0" />
          <Dialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
            <Dialog.Popup className="w-full max-w-md rounded-2xl border bg-card p-6 text-card-foreground shadow-xl outline-none data-[open]:animate-in data-[open]:fade-in-0 data-[open]:zoom-in-95">
              <Dialog.Title className="font-display text-2xl font-semibold">
                {t("deposit.title")}
              </Dialog.Title>
              <Dialog.Description className="mt-2 text-sm text-muted-foreground">
                {t("deposit.description")}
              </Dialog.Description>
              <form className="mt-6 grid gap-5" onSubmit={submitDeposit}>
                <fieldset className="grid gap-2">
                  <legend className="mb-2 text-sm font-medium">
                    {t("deposit.quickAmounts")}
                  </legend>
                  <div className="grid grid-cols-3 gap-2">
                    {QUICK_AMOUNTS.map((quickAmount) => (
                      <Button
                        key={quickAmount}
                        type="button"
                        variant={amount === String(quickAmount) ? "secondary" : "outline"}
                        aria-pressed={amount === String(quickAmount)}
                        onClick={() => chooseAmount(quickAmount)}
                      >
                        {formatMoney(quickAmount)}
                      </Button>
                    ))}
                  </div>
                </fieldset>
                <label className="grid gap-2 text-sm font-medium" htmlFor="deposit-amount">
                  {t("deposit.amountLabel")}
                  <Input
                    id="deposit-amount"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_DEPOSIT}
                    step={1}
                    value={amount}
                    aria-invalid={!!amountError}
                    aria-describedby={amountError ? "deposit-amount-error" : "deposit-amount-hint"}
                    onChange={(event) => {
                      setAmount(event.target.value);
                      setAmountError(null);
                    }}
                  />
                </label>
                {amountError ? (
                  <p id="deposit-amount-error" className="text-sm text-destructive" role="alert">
                    {amountError}
                  </p>
                ) : (
                  <p id="deposit-amount-hint" className="-mt-3 text-xs text-muted-foreground">
                    {t("deposit.limit", { max: formatMoney(MAX_DEPOSIT) })}
                  </p>
                )}
                {depositError ? (
                  <p className="text-sm text-destructive" role="alert">
                    {t("deposit.failed")}
                  </p>
                ) : null}
                <div className="flex justify-end gap-2">
                  <Dialog.Close
                    disabled={deposit.isPending}
                    className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-3 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                  >
                    {t("deposit.cancel")}
                  </Dialog.Close>
                  <Button type="submit" disabled={deposit.isPending}>
                    {deposit.isPending ? t("deposit.pending") : t("deposit.submit")}
                  </Button>
                </div>
              </form>
            </Dialog.Popup>
          </Dialog.Viewport>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  );
}

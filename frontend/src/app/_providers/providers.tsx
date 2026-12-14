"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { Toaster } from "sonner";
import { useSessionBootstrap } from "@/entities/user";
import { ThemeSync, useThemeStore } from "@/features/switch-theme";
import { isApiError } from "@/shared/api";
import { useRealtimeConnection } from "./use-realtime-connection";

const MAX_QUERY_RETRIES = 2;

const shouldRetry = (failureCount: number, error: unknown) => {
  if (isApiError(error) && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < MAX_QUERY_RETRIES;
};

function SessionBootstrap() {
  useSessionBootstrap();
  useRealtimeConnection();
  return null;
}

function AppToaster() {
  const theme = useThemeStore((state) => state.theme);
  return <Toaster theme={theme} position="top-right" richColors closeButton />;
}

export function Providers({ children }: React.PropsWithChildren) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: shouldRetry,
            refetchOnWindowFocus: false,
          },
          mutations: { retry: false },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeSync />
      <SessionBootstrap />
      {children}
      <AppToaster />
    </QueryClientProvider>
  );
}

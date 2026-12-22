"use client";

import * as React from "react";
import { silentRefreshSession } from "@/lib/api-client";
import { QueryProvider } from "./query-provider";
import { SocketProvider } from "./socket-provider";
import { ThemeProvider } from "./theme-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  React.useEffect(() => {
    void silentRefreshSession();
  }, []);

  return (
    <ThemeProvider>
      <QueryProvider>
        <SocketProvider>{children}</SocketProvider>
      </QueryProvider>
    </ThemeProvider>
  );
}

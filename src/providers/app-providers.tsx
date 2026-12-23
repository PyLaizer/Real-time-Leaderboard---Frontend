"use client";

import * as React from "react";
import { MotionConfig } from "motion/react";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "./auth-provider";
import { QueryProvider } from "./query-provider";
import { SocketProvider } from "./socket-provider";
import { ThemeProvider } from "./theme-provider";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <QueryProvider>
          <AuthProvider>
            <SocketProvider>
              {children}
              <Toaster position="bottom-right" richColors closeButton />
            </SocketProvider>
          </AuthProvider>
        </QueryProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

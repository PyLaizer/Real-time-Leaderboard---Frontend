"use client";

import * as React from "react";
import { MotionConfig } from "motion/react";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "./auth-provider";
import { QueryProvider } from "./query-provider";
import { RankChangeToastListener } from "./rank-change-toast-listener";
import { SocketProvider } from "./socket-provider";
import { ThemeProvider } from "./theme-provider";

const MOBILE_QUERY = "(max-width: 767px)";

function subscribeToMobileQuery(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const mediaQuery = window.matchMedia(MOBILE_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getIsMobileSnapshot(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia(MOBILE_QUERY).matches;
}

function getIsMobileServerSnapshot(): boolean {
  return false;
}

function ResponsiveToaster() {
  const isMobile = React.useSyncExternalStore(
    subscribeToMobileQuery,
    getIsMobileSnapshot,
    getIsMobileServerSnapshot,
  );

  return (
    <Toaster
      position={isMobile ? "bottom-center" : "top-right"}
      offset={isMobile ? { bottom: 16 } : { top: 76, right: 24 }}
      richColors
      closeButton
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <QueryProvider>
          <AuthProvider>
            <SocketProvider>
              <RankChangeToastListener />
              {children}
              <ResponsiveToaster />
            </SocketProvider>
          </AuthProvider>
        </QueryProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}

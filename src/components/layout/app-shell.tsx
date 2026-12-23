import * as React from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <React.Suspense
        fallback={
          <header className="sticky top-0 z-40 h-16 border-b border-border bg-background" />
        }
      >
        <Navbar />
      </React.Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

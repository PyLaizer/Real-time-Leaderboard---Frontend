import type { Metadata } from "next";
import * as React from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center">
      <React.Suspense
        fallback={
          <div className="mx-auto w-full max-w-6xl px-6 py-12">
            <Skeleton className="h-[460px] w-full rounded-lg" />
          </div>
        }
      >
        <LoginForm />
      </React.Suspense>
    </div>
  );
}

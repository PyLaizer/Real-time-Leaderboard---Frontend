import type { Metadata } from "next";
import * as React from "react";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <div className="dot-grid-bg flex min-h-[calc(100vh-8rem)] items-center justify-center px-4 py-12">
      <React.Suspense fallback={<Skeleton className="h-[380px] w-full max-w-md rounded-xl" />}>
        <LoginForm />
      </React.Suspense>
    </div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { RankUpIllustration } from "./rank-up-illustration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { getSafeRedirectPath } from "@/lib/format";
import { loginSchema, type LoginFormValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/auth-provider";

const FEATURE_PILLS = ["Server-Graded", "+20% Speed Bonus", "Real-Time Sync"] as const;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isAuthenticated, isInitializing } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const nextPath = getSafeRedirectPath(searchParams.get("next"), "/");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
  });

  React.useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      router.replace(nextPath);
    }
  }, [isAuthenticated, isInitializing, nextPath, router]);

  async function onSubmit(values: LoginFormValues) {
    setServerError(null);
    try {
      const result = await login({
        identifier: values.identifier.trim().toLowerCase(),
        password: values.password,
      });
      toast.success(`Welcome back, ${result.user.displayName}.`);
    } catch (error) {
      if (error instanceof ApiError) {
        setServerError(error.messages.join(" "));
      } else {
        setServerError("Unable to reach the server. Please try again.");
      }
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mx-auto w-full max-w-6xl px-6 py-12"
    >
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left Panel (5 cols — Editorial Telemetry Showcase) */}
        <AmbientHeroSurface
          className="flex flex-col p-8 lg:col-span-5"
          contentClassName="flex flex-1 flex-col justify-between gap-6"
        >
          <div className="flex flex-col gap-4">
            <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Competitor Access
            </span>
            <h1 className="font-heading text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-[44px] sm:leading-[48px]">
              Every millisecond counts.
            </h1>
            <p className="text-[15px] leading-[22px] text-muted-foreground">
              Sign in to submit server-graded quizzes, earn speed bonuses, and receive live rank-up
              alerts.
            </p>
          </div>

          <RankUpIllustration variant="login" />

          {/* Embedded Live Arena Snapshot Mini-Card */}
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
                Live Arena Snapshot
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-pulse-live" aria-hidden="true" />
                <span className="font-mono text-xs text-muted-foreground tabular-nums">34ms</span>
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-border py-1.5">
              <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                #01 @aria_k
              </span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                4,820 pts
              </span>
            </div>

            <div className="flex items-center justify-between border-b border-border py-1.5">
              <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                #02 @ada_dev
              </span>
              <span className="rounded-sm bg-pulse-lime px-1.5 py-0.5 font-mono text-xs font-semibold text-pulse-lime-foreground tabular-nums">
                +180 pts
              </span>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                WS Sync · 34ms
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground">
                <span className="size-2 rounded-full bg-pulse-live" aria-hidden="true" />
                Live
              </span>
            </div>
          </div>

          {/* 3 Compact Feature Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {FEATURE_PILLS.map((pill) => (
              <span
                key={pill}
                className="rounded-full border border-border bg-card px-2.5 py-1 font-mono text-xs font-medium text-foreground"
              >
                {pill}
              </span>
            ))}
          </div>
        </AmbientHeroSurface>

        {/* Right Panel (7 cols — Sign In Form Card) */}
        <section className="flex flex-col justify-center rounded-lg border border-border bg-card p-8 lg:col-span-7">
          <div className="mx-auto flex w-full max-w-md flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <h2 className="font-heading text-[28px] leading-[34px] font-bold tracking-tight text-foreground">
                Sign in to RankPulse
              </h2>
              <p className="text-[15px] leading-[22px] text-muted-foreground">
                Enter your handle or email to resume competing.
              </p>
            </header>

            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{serverError}</span>
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="identifier" className="text-sm font-semibold">
                  Username or email
                </Label>
                <Input
                  id="identifier"
                  type="text"
                  autoComplete="username"
                  placeholder="ada_dev or ada@rankpulse.io"
                  aria-invalid={Boolean(errors.identifier)}
                  className="h-10 px-4"
                  {...register("identifier")}
                />
                {errors.identifier && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.identifier.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password" className="text-sm font-semibold">
                  Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={Boolean(errors.password)}
                  className="h-10 px-4"
                  {...register("password")}
                />
                {errors.password && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.password.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 h-10 w-full font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
              New to the arena?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}

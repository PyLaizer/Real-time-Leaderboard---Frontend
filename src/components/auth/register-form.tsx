"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Loader2, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { RankUpIllustration } from "./rank-up-illustration";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { registerSchema, type RegisterFormValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/auth-provider";

const FEATURE_PILLS = ["Best-Score Delta", "Timestamp Tie-Break", "Instant WebSocket"] as const;

export function RegisterForm() {
  const router = useRouter();
  const { register: registerAccount, isAuthenticated, isInitializing } = useAuth();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      displayName: "",
      password: "",
      confirmPassword: "",
    },
  });

  React.useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, isInitializing, router]);

  async function onSubmit(values: RegisterFormValues) {
    setServerError(null);
    try {
      const trimmedDisplayName = values.displayName?.trim();
      const result = await registerAccount({
        username: values.username.trim().toLowerCase(),
        email: values.email.trim().toLowerCase(),
        password: values.password,
        ...(trimmedDisplayName ? { displayName: trimmedDisplayName } : {}),
      });
      toast.success(`Account created. Welcome to RankPulse, ${result.user.displayName}!`);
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
        {/* Left Panel (5 cols — Editorial Onboarding Showcase) */}
        <AmbientHeroSurface
          className="flex flex-col p-8 lg:col-span-5"
          contentClassName="flex flex-1 flex-col justify-between gap-6"
        >
          <div className="flex flex-col gap-4">
            <span className="text-xs font-semibold tracking-[0.08em] text-muted-foreground uppercase">
              Join the Arena
            </span>
            <h1 className="font-heading text-4xl leading-[1.1] font-bold tracking-tight text-foreground sm:text-[44px] sm:leading-[48px]">
              Claim your handle. Climb live.
            </h1>
            <p className="text-[15px] leading-[22px] text-muted-foreground">
              Best-score delta protection prevents score farming, while earlier-timestamp
              tie-breaking rewards fast, accurate submissions.
            </p>
          </div>

          <RankUpIllustration variant="register" />

          {/* Embedded Rank Up! Toast Preview Card */}
          <div
            role="status"
            className="flex items-center gap-4 rounded-lg border border-border border-l-2 border-l-primary bg-card px-4 py-3 shadow-sm"
          >
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-sm bg-pulse-lime text-pulse-lime-foreground">
              <TrendingUp className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-foreground">Rank Up! #16 → #14</span>
              <span className="font-mono text-xs text-muted-foreground tabular-nums">
                +140 pts in Algorithms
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

        {/* Right Panel (7 cols — Create Account Form Card) */}
        <section className="flex flex-col justify-center rounded-lg border border-border bg-card p-8 lg:col-span-7">
          <div className="mx-auto flex w-full max-w-lg flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <h2 className="font-heading text-[28px] leading-[34px] font-bold tracking-tight text-foreground">
                Create your account
              </h2>
              <p className="text-[15px] leading-[22px] text-muted-foreground">
                Reserve your competitor handle and enter the live coding arena.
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
                <Label htmlFor="username" className="text-sm font-semibold">
                  Username
                </Label>
                <Input
                  id="username"
                  type="text"
                  autoComplete="username"
                  placeholder="ada_dev"
                  aria-invalid={Boolean(errors.username)}
                  className="h-10 px-4"
                  {...register("username")}
                />
                {errors.username ? (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.username.message}
                  </p>
                ) : (
                  <p className="font-mono text-xs text-muted-foreground">
                    3–32 chars · letters, numbers, underscores
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="email" className="text-sm font-semibold">
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@rankpulse.io"
                  aria-invalid={Boolean(errors.email)}
                  className="h-10 px-4"
                  {...register("email")}
                />
                {errors.email && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.email.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="displayName" className="text-sm font-semibold">
                  Display name <span className="font-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="displayName"
                  type="text"
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                  aria-invalid={Boolean(errors.displayName)}
                  className="h-10 px-4"
                  {...register("displayName")}
                />
                {errors.displayName && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {errors.displayName.message}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="password" className="text-sm font-semibold">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Min. 8 chars"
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

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="confirmPassword" className="text-sm font-semibold">
                    Confirm password
                  </Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    aria-invalid={Boolean(errors.confirmPassword)}
                    className="h-10 px-4"
                    {...register("confirmPassword")}
                  />
                  {errors.confirmPassword && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 h-10 w-full font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}

"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiError } from "@/lib/api-client";
import { getSafeRedirectPath } from "@/lib/format";
import { loginSchema, type LoginFormValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/auth-provider";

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
      className="w-full max-w-md"
    >
      <Card className="border-border bg-card shadow-xs">
        <CardHeader className="space-y-1.5">
          <p className="text-[11px] font-semibold tracking-widest text-muted-foreground uppercase">
            Competitor Access
          </p>
          <CardTitle className="text-2xl font-bold tracking-tight">Sign in to RankPulse</CardTitle>
          <CardDescription>
            Enter your username or email to track ranks, submit quizzes, and receive live updates.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <CardContent className="space-y-4">
            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{serverError}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="identifier">Username or email</Label>
              <Input
                id="identifier"
                type="text"
                autoComplete="username"
                placeholder="ada_dev or ada@example.com"
                aria-invalid={Boolean(errors.identifier)}
                {...register("identifier")}
              />
              {errors.identifier && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.identifier.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                aria-invalid={Boolean(errors.password)}
                {...register("password")}
              />
              {errors.password && (
                <p role="alert" className="text-xs font-medium text-destructive">
                  {errors.password.message}
                </p>
              )}
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-4 pt-2">
            <Button type="submit" disabled={isSubmitting} className="h-10 w-full font-semibold">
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

            <p className="text-center text-sm text-muted-foreground">
              New to the arena?{" "}
              <Link
                href="/register"
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </motion.div>
  );
}

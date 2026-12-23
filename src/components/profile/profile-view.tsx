"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Loader2,
  LogOut,
  Mail,
  Save,
  Shield,
  ShieldAlert,
  Trophy,
} from "lucide-react";
import { motion } from "motion/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DifficultyBadge } from "@/components/ui/difficulty-badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApiError } from "@/lib/api-client";
import { scoresApi } from "@/lib/api/scores";
import { usersApi } from "@/lib/api/users";
import {
  formatDate,
  formatDateTime,
  formatDelta,
  formatDurationMs,
  formatScore,
  getInitials,
} from "@/lib/format";
import { updateProfileSchema, type UpdateProfileFormValues } from "@/lib/validation/auth";
import { useAuth } from "@/providers/auth-provider";

const HISTORY_PAGE_SIZE = 10;

export function ProfileView() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const {
    user,
    isAuthenticated,
    isInitializing,
    isLoggingOut: isAuthLoggingOut,
    logout,
    logoutAll,
    updateLocalUser,
  } = useAuth();
  const [page, setPage] = React.useState(1);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isLocalLoggingOut, setIsLocalLoggingOut] = React.useState(false);
  const isLoggingOut = isAuthLoggingOut || isLocalLoggingOut;

  React.useEffect(() => {
    if (!isInitializing && !isAuthenticated && !isLoggingOut) {
      router.replace("/login?next=/profile");
    }
  }, [isAuthenticated, isInitializing, isLoggingOut, router]);

  const profileQuery = useQuery({
    queryKey: ["me", "profile"],
    queryFn: () => usersApi.getMe(),
    enabled: isAuthenticated,
  });

  const historyQuery = useQuery({
    queryKey: ["me", "scores", { page, limit: HISTORY_PAGE_SIZE }],
    queryFn: () => scoresApi.getMyHistory({ page, limit: HISTORY_PAGE_SIZE }),
    enabled: isAuthenticated,
  });

  const activeProfile = profileQuery.data ?? user;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<UpdateProfileFormValues>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      username: activeProfile?.username ?? "",
      displayName: activeProfile?.displayName ?? "",
    },
  });

  React.useEffect(() => {
    if (profileQuery.data && !isDirty) {
      reset({
        username: profileQuery.data.username,
        displayName: profileQuery.data.displayName,
      });
    }
  }, [profileQuery.data, isDirty, reset]);

  const updateMutation = useMutation({
    mutationFn: async (values: UpdateProfileFormValues) => {
      const previousUsername = activeProfile?.username;
      const updated = await usersApi.updateMe({
        username: values.username.trim().toLowerCase(),
        displayName: values.displayName.trim(),
      });
      return { updated, previousUsername };
    },
    onSuccess: ({ updated, previousUsername }) => {
      setFormError(null);
      updateLocalUser({
        id: updated.id,
        username: updated.username,
        email: updated.email,
        displayName: updated.displayName,
        role: updated.role,
        createdAt: updated.createdAt,
      });
      queryClient.setQueryData(["me", "profile"], updated);
      if (previousUsername && previousUsername !== updated.username) {
        queryClient.removeQueries({ queryKey: ["players", previousUsername] });
      }
      void queryClient.invalidateQueries({ queryKey: ["players", updated.username] });
      reset({
        username: updated.username,
        displayName: updated.displayName,
      });
      toast.success("Profile updated.");
    },
    onError: (error) => {
      if (error instanceof ApiError) {
        setFormError(error.messages.join(" "));
      } else {
        setFormError("Could not update profile. Please try again.");
      }
    },
  });

  async function handleLogout() {
    setIsLocalLoggingOut(true);
    try {
      await logout();
      toast.success("Signed out.");
      router.replace("/");
    } finally {
      setIsLocalLoggingOut(false);
    }
  }

  async function handleLogoutAll() {
    setIsLocalLoggingOut(true);
    try {
      await logoutAll();
      toast.success("Signed out from all devices.");
      router.replace("/");
    } catch {
      toast.error("Local session cleared, but server revocation failed.");
      router.replace("/");
    } finally {
      setIsLocalLoggingOut(false);
    }
  }

  if (isInitializing || (!isAuthenticated && !activeProfile)) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-36 w-full rounded-xl" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (!isAuthenticated || !activeProfile) {
    return null;
  }

  const totalPages = historyQuery.data
    ? Math.max(1, Math.ceil(historyQuery.data.total / historyQuery.data.limit))
    : 1;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8"
    >
      {/* Account Summary Header */}
      <Card className="dot-grid-bg border-border bg-card">
        <CardContent className="flex flex-col justify-between gap-6 p-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <Avatar className="size-16 border border-border">
              <AvatarFallback className="bg-accent font-heading text-xl font-bold text-foreground">
                {getInitials(activeProfile.displayName, activeProfile.username)}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold tracking-tight">{activeProfile.displayName}</h1>
                <Badge
                  variant={activeProfile.role === "ADMIN" ? "default" : "secondary"}
                  className="font-mono text-[10px] tracking-wider uppercase"
                >
                  {activeProfile.role === "ADMIN" && <Shield className="mr-1 size-3" />}
                  {activeProfile.role}
                </Badge>
              </div>
              <p className="font-mono text-sm text-muted-foreground">@{activeProfile.username}</p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="size-3.5" />
                  {activeProfile.email}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Calendar className="size-3.5" />
                  Joined {formatDate(activeProfile.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/players/${activeProfile.username}`}
              className={cn(buttonVariants({ variant: "outline" }), "h-9 gap-1.5 bg-card")}
            >
              Public Profile
              <ExternalLink className="size-3.5" />
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Tabs: Score History & Account Settings */}
      <Tabs defaultValue="history" className="space-y-4">
        <TabsList>
          <TabsTrigger value="history">Score History</TabsTrigger>
          <TabsTrigger value="settings">Account Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="history">
          <Card className="border-border bg-card">
            <CardHeader className="flex flex-row items-center justify-between gap-4">
              <div>
                <CardTitle className="text-lg">Quiz Attempts & Score History</CardTitle>
                <CardDescription>
                  Every server-graded submission with base score, speed bonus, and leaderboard
                  delta.
                </CardDescription>
              </div>
              {historyQuery.data && (
                <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                  {historyQuery.data.total} total
                </span>
              )}
            </CardHeader>
            <CardContent className="p-0">
              {historyQuery.isLoading ? (
                <div className="space-y-3 p-6">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : historyQuery.isError ? (
                <div className="flex items-center gap-2 p-6 text-sm text-destructive">
                  <AlertCircle className="size-4" />
                  <span>Failed to load score history.</span>
                </div>
              ) : !historyQuery.data || historyQuery.data.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <Trophy className="size-8 text-muted-foreground/60" />
                  <div className="space-y-1">
                    <p className="font-semibold">No quiz attempts yet</p>
                    <p className="text-sm text-muted-foreground">
                      Complete a coding quiz to earn points and appear on the live leaderboard.
                    </p>
                  </div>
                  <Link
                    href="/quizzes"
                    className={cn(buttonVariants({ variant: "default" }), "mt-1")}
                  >
                    Browse Quizzes
                  </Link>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm">
                      <thead>
                        <tr className="border-y border-border bg-muted/60 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                          <th scope="col" className="px-6 py-3">
                            Quiz
                          </th>
                          <th scope="col" className="px-4 py-3">
                            Topic
                          </th>
                          <th scope="col" className="px-4 py-3 text-right">
                            Score
                          </th>
                          <th scope="col" className="px-4 py-3 text-right">
                            Delta
                          </th>
                          <th scope="col" className="px-4 py-3 text-right">
                            Accuracy
                          </th>
                          <th scope="col" className="px-4 py-3 text-right">
                            Time
                          </th>
                          <th scope="col" className="px-6 py-3 text-right">
                            Submitted
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {historyQuery.data.items.map((item) => (
                          <tr
                            key={item.id}
                            className="transition-colors duration-100 hover:bg-muted/40"
                          >
                            <td className="px-6 py-3.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-medium text-foreground">
                                  {item.quiz.title}
                                </span>
                                <DifficultyBadge difficulty={item.quiz.difficulty} />
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-muted-foreground">{item.topic.name}</td>
                            <td className="px-4 py-3.5 text-right font-mono font-semibold tabular-nums">
                              <div>{formatScore(item.score)}</div>
                              {item.speedBonus > 0 && (
                                <div className="text-[11px] font-normal text-muted-foreground">
                                  +{item.speedBonus} speed
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono tabular-nums">
                              {item.scoreDelta > 0 ? (
                                <span className="inline-flex rounded-sm bg-pulse-lime px-1.5 py-0.5 text-xs font-semibold text-pulse-lime-foreground">
                                  {formatDelta(item.scoreDelta)}
                                </span>
                              ) : (
                                <span className="text-xs text-muted-foreground">0 pts</span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs tabular-nums">
                              {item.correctCount}/{item.totalQuestions}
                            </td>
                            <td className="px-4 py-3.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="size-3" />
                                {formatDurationMs(item.completionTimeMs)}
                              </span>
                            </td>
                            <td className="px-6 py-3.5 text-right font-mono text-xs text-muted-foreground tabular-nums">
                              {formatDateTime(item.submittedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="flex items-center justify-between border-t border-border px-6 py-3">
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      Page {page} of {totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="size-4" />
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={page >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        Next
                        <ChevronRight className="size-4" />
                      </Button>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          {/* Edit Profile Card */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Edit Profile</CardTitle>
              <CardDescription>
                Changes to your display name or handle reflect immediately across all leaderboards.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form
                onSubmit={handleSubmit((values) => updateMutation.mutate(values))}
                className="max-w-lg space-y-4"
                noValidate
              >
                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="profile-display-name">Display name</Label>
                  <Input
                    id="profile-display-name"
                    type="text"
                    aria-invalid={Boolean(errors.displayName)}
                    {...register("displayName")}
                  />
                  {errors.displayName && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.displayName.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="profile-username">Username</Label>
                  <Input
                    id="profile-username"
                    type="text"
                    aria-invalid={Boolean(errors.username)}
                    {...register("username")}
                  />
                  {errors.username && (
                    <p role="alert" className="text-xs font-medium text-destructive">
                      {errors.username.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={!isDirty || updateMutation.isPending}
                  className="font-semibold"
                >
                  {updateMutation.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving…
                    </>
                  ) : (
                    <>
                      <Save className="size-4" />
                      Save Changes
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Session Security Card */}
          <Card className="border-border bg-card">
            <CardHeader>
              <CardTitle className="text-lg">Session Security</CardTitle>
              <CardDescription>
                Manage your active refresh tokens across this browser and other devices.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold">Sign out of this device</p>
                  <p className="text-xs text-muted-foreground">
                    Revokes your current browser refresh token and resets WebSocket auth.
                  </p>
                </div>
                <Button
                  variant="outline"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                >
                  <LogOut className="size-4" />
                  Sign Out
                </Button>
              </div>

              <Separator />

              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <p className="text-sm font-semibold text-destructive">Sign out all devices</p>
                  <p className="text-xs text-muted-foreground">
                    Immediately revokes every active refresh token linked to your account.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  disabled={isLoggingOut}
                  onClick={() => void handleLogoutAll()}
                >
                  <ShieldAlert className="size-4" />
                  Sign Out All Devices
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}

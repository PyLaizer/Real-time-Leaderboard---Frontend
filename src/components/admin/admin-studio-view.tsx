"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { cn } from "cn";
import { Shield, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";
import { AmbientHeroSurface } from "@/components/ui/ambient-hero-surface";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { quizzesApi } from "@/lib/api/quizzes";
import { topicsApi } from "@/lib/api/topics";
import { useAuth } from "@/providers/auth-provider";
import { CreateQuizForm } from "./create-quiz-form";
import { CreateTopicForm } from "./create-topic-form";
import { ExistingTopicsCard } from "./existing-topics-card";
import { ManageQuizzesPanel } from "./manage-quizzes-panel";

type StudioTab = "manage" | "quiz" | "topic";

const STUDIO_TABS: readonly { id: StudioTab; label: string }[] = [
  { id: "manage", label: "Manage Quizzes" },
  { id: "quiz", label: "Create Quiz" },
  { id: "topic", label: "Create Topic" },
];

export function AdminStudioView() {
  const router = useRouter();
  const { user, isAuthenticated, isInitializing } = useAuth();
  const [activeTab, setActiveTab] = React.useState<StudioTab>("manage");
  const [preferredTopicSlug, setPreferredTopicSlug] = React.useState<string | undefined>(undefined);

  const isAdmin = isAuthenticated && user?.role === "ADMIN";

  React.useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      router.replace("/login?next=%2Fadmin");
    }
  }, [isAuthenticated, isInitializing, router]);

  const topicsQuery = useQuery({
    queryKey: ["topics"],
    queryFn: () => topicsApi.list(),
    enabled: isAdmin,
    staleTime: 60_000,
  });

  const draftCountQuery = useQuery({
    queryKey: ["admin", "quizzes", "draft-count"],
    queryFn: () => quizzesApi.listAdmin({ status: "draft", page: 1, limit: 1 }),
    enabled: isAdmin,
    staleTime: 30_000,
  });

  if (isInitializing || !isAuthenticated) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-36 w-full" />
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <Skeleton className="h-[520px] lg:col-span-8" />
          <Skeleton className="h-[360px] lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center px-4 py-20 sm:px-6">
        <section
          aria-label="Access Restricted"
          className="flex w-full flex-col items-center gap-4 border border-border bg-card p-8 text-center"
        >
          <div className="flex size-12 items-center justify-center border border-destructive/40 bg-destructive/10">
            <ShieldAlert className="size-6 text-destructive" aria-hidden="true" />
          </div>
          <span className="font-mono text-xs font-semibold tracking-widest text-destructive uppercase">
            403 · Access Restricted
          </span>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Admin permissions required
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            Signed in as <span className="font-mono text-foreground">@{user?.username}</span> (role:{" "}
            <span className="font-mono text-foreground">{user?.role}</span>). Creating topics and
            publishing quizzes is restricted to platform administrators.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className={cn(buttonVariants({ variant: "default" }), "font-semibold")}>
              Back to Leaderboard
            </Link>
            <Link
              href="/quizzes"
              className={cn(buttonVariants({ variant: "outline" }), "font-semibold")}
            >
              Browse Quizzes
            </Link>
          </div>
        </section>
      </div>
    );
  }

  const topics = topicsQuery.data ?? [];
  const totalPublishedQuizzes = topics.reduce((sum, topic) => sum + topic.quizCount, 0);
  const totalDraftQuizzes = draftCountQuery.data?.total;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Editorial Studio Header */}
      <AmbientHeroSurface className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-1.5">
            <div className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Shield className="size-3.5 text-primary" aria-hidden="true" />
              <span className="text-[11px] font-semibold tracking-[0.08em] uppercase">
                Admin Studio · Role: Admin
              </span>
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground sm:text-[40px] sm:leading-[44px]">
              Manage Topics &amp; Coding Quizzes
            </h1>
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Create categories, audit answer keys, edit metadata, and control quiz publishing.
            </p>
          </div>

          <div className="shrink-0 border border-border bg-muted px-4 py-2">
            <span className="font-mono text-xs tabular-nums text-foreground">
              {topicsQuery.isLoading
                ? "Loading catalog…"
                : `${topics.length} ${topics.length === 1 ? "Topic" : "Topics"} · ${totalPublishedQuizzes} Published${
                    totalDraftQuizzes !== undefined
                      ? ` · ${totalDraftQuizzes} ${totalDraftQuizzes === 1 ? "Draft" : "Drafts"}`
                      : ""
                  }`}
            </span>
          </div>
        </div>
      </AmbientHeroSurface>

      {/* 2. Segmented Studio Tabs */}
      <section aria-label="Studio mode selector">
        <div
          role="tablist"
          aria-label="Admin Studio modes"
          onKeyDown={(event) => {
            const currentIdx = STUDIO_TABS.findIndex((t) => t.id === activeTab);
            if (event.key === "ArrowRight") {
              event.preventDefault();
              const nextTab = STUDIO_TABS[(currentIdx + 1) % STUDIO_TABS.length].id;
              setActiveTab(nextTab);
              document.getElementById(`studio-tab-${nextTab}`)?.focus();
            } else if (event.key === "ArrowLeft") {
              event.preventDefault();
              const prevTab =
                STUDIO_TABS[(currentIdx - 1 + STUDIO_TABS.length) % STUDIO_TABS.length].id;
              setActiveTab(prevTab);
              document.getElementById(`studio-tab-${prevTab}`)?.focus();
            }
          }}
          className="inline-flex max-w-full flex-wrap gap-1 border border-border bg-muted p-1"
        >
          {STUDIO_TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`studio-tab-${tab.id}`}
                role="tab"
                type="button"
                tabIndex={selected ? 0 : -1}
                aria-selected={selected}
                aria-controls={`studio-panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "px-4 py-1.5 text-sm font-semibold transition-colors duration-100",
                  selected
                    ? "border border-border bg-card text-foreground"
                    : "border border-transparent text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Studio Workspace */}
      <motion.div
        key={activeTab}
        id={`studio-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`studio-tab-${activeTab}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        {activeTab === "manage" ? (
          <ManageQuizzesPanel topics={topics} onSwitchToCreate={() => setActiveTab("quiz")} />
        ) : activeTab === "quiz" ? (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <CreateQuizForm topics={topics} preferredTopicSlug={preferredTopicSlug} />
            </div>

            <aside
              aria-label="Topics management sidebar"
              className="flex flex-col gap-6 lg:sticky lg:top-24 lg:col-span-4"
            >
              <CreateTopicForm
                title="Quick Create Topic"
                compact
                onCreated={(created) => setPreferredTopicSlug(created.slug)}
              />
              <ExistingTopicsCard topics={topics} isLoading={topicsQuery.isLoading} />
            </aside>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <CreateTopicForm
                title="Create New Topic"
                compact={false}
                onCreated={(created) => setPreferredTopicSlug(created.slug)}
              />
            </div>
            <div className="lg:col-span-5">
              <ExistingTopicsCard topics={topics} isLoading={topicsQuery.isLoading} />
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

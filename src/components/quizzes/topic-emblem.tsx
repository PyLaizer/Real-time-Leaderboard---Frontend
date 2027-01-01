"use client";

import { cn } from "cn";

export interface TopicVisualTheme {
  barClass: string;
  emblemBgClass: string;
  emblemTextClass: string;
  hoverBorderClass: string;
}

const TOPIC_THEMES: Record<string, TopicVisualTheme> = {
  cobalt: {
    barClass: "bg-primary",
    emblemBgClass: "bg-primary/12 border-primary/30",
    emblemTextClass: "text-primary",
    hoverBorderClass: "hover:border-primary",
  },
  emerald: {
    barClass: "bg-pulse-live",
    emblemBgClass: "bg-pulse-live/15 border-pulse-live/35",
    emblemTextClass: "text-pulse-live",
    hoverBorderClass: "hover:border-pulse-live",
  },
  amber: {
    barClass: "bg-podium-gold",
    emblemBgClass: "bg-podium-gold/15 border-podium-gold/35",
    emblemTextClass: "text-podium-gold",
    hoverBorderClass: "hover:border-podium-gold",
  },
  violet: {
    barClass: "bg-violet-600 dark:bg-violet-400",
    emblemBgClass: "bg-violet-500/12 border-violet-500/30",
    emblemTextClass: "text-violet-600 dark:text-violet-400",
    hoverBorderClass: "hover:border-violet-500",
  },
  rose: {
    barClass: "bg-rose-600 dark:bg-rose-400",
    emblemBgClass: "bg-rose-500/12 border-rose-500/30",
    emblemTextClass: "text-rose-600 dark:text-rose-400",
    hoverBorderClass: "hover:border-rose-500",
  },
};

const PALETTE_KEYS = ["cobalt", "violet", "emerald", "amber", "rose"] as const;

export function getTopicTheme(slug: string): TopicVisualTheme {
  const normalized = slug.toLowerCase();
  if (normalized.includes("algo") || normalized.includes("dsa") || normalized.includes("graph")) {
    return TOPIC_THEMES.cobalt;
  }
  if (
    normalized.includes("type") ||
    normalized.includes("script") ||
    normalized.includes("react") ||
    normalized.includes("js")
  ) {
    return TOPIC_THEMES.violet;
  }
  if (
    normalized.includes("system") ||
    normalized.includes("distribut") ||
    normalized.includes("arch")
  ) {
    return TOPIC_THEMES.emerald;
  }
  if (
    normalized.includes("data") ||
    normalized.includes("sql") ||
    normalized.includes("redis") ||
    normalized.includes("postgres")
  ) {
    return TOPIC_THEMES.amber;
  }

  let hash = 0;
  for (let i = 0; i < normalized.length; i += 1) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }
  return TOPIC_THEMES[PALETTE_KEYS[hash % PALETTE_KEYS.length]];
}

interface TopicEmblemProps {
  slug: string;
  className?: string;
}

export function TopicEmblem({ slug, className }: TopicEmblemProps) {
  const normalized = slug.toLowerCase();
  const theme = getTopicTheme(slug);

  let icon: React.ReactNode;
  if (normalized.includes("algo") || normalized.includes("dsa") || normalized.includes("graph")) {
    // Connected graph nodes
    icon = (
      <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
        <path
          d="M5 14L10 6L15 14M5 14H15"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <circle cx="10" cy="6" r="2" fill="currentColor" />
        <circle cx="5" cy="14" r="2" fill="currentColor" />
        <circle cx="15" cy="14" r="2" fill="currentColor" />
      </svg>
    );
  } else if (
    normalized.includes("type") ||
    normalized.includes("script") ||
    normalized.includes("react") ||
    normalized.includes("js")
  ) {
    // Generic type brackets <T>
    icon = (
      <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
        <path
          d="M6.5 6L3 10L6.5 14M13.5 6L17 10L13.5 14M11.2 4.5L8.8 15.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  } else if (
    normalized.includes("system") ||
    normalized.includes("distribut") ||
    normalized.includes("arch")
  ) {
    // Distributed cluster nodes
    icon = (
      <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
        <rect x="2.5" y="3" width="5" height="5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="12.5" y="3" width="5" height="5" stroke="currentColor" strokeWidth="1.6" />
        <rect x="7.5" y="12" width="5" height="5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M7.5 5.5H12.5M5 8V10.5H10V12M15 8V10.5H10"
          stroke="currentColor"
          strokeWidth="1.4"
        />
      </svg>
    );
  } else if (
    normalized.includes("data") ||
    normalized.includes("sql") ||
    normalized.includes("redis") ||
    normalized.includes("postgres")
  ) {
    // Stacked database cylinder
    icon = (
      <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
        <ellipse cx="10" cy="5.5" rx="6" ry="2.2" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M4 5.5V14.5C4 15.7 6.7 16.7 10 16.7C13.3 16.7 16 15.7 16 14.5V5.5"
          stroke="currentColor"
          strokeWidth="1.6"
        />
        <path
          d="M4 10C4 11.2 6.7 12.2 10 12.2C13.3 12.2 16 11.2 16 10"
          stroke="currentColor"
          strokeWidth="1.5"
        />
      </svg>
    );
  } else {
    // Crisp code terminal spark
    icon = (
      <svg viewBox="0 0 20 20" fill="none" className="size-4" aria-hidden="true">
        <path
          d="M4 6.5L8 10L4 13.5M10.5 13.5H16"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-7 shrink-0 items-center justify-center border transition-transform duration-150 group-hover:scale-105",
        theme.emblemBgClass,
        theme.emblemTextClass,
        className,
      )}
    >
      {icon}
    </span>
  );
}

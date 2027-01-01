import Link from "next/link";
import { cn } from "cn";

interface BrandLogoProps {
  className?: string;
  showWordmark?: boolean;
}

export function BrandLogo({ className, showWordmark = true }: BrandLogoProps) {
  return (
    <Link
      href="/"
      aria-label={showWordmark ? undefined : "RankPulse home"}
      className={cn(
        "group inline-flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-150 group-hover:scale-105"
      >
        <rect
          x="2"
          y="13"
          width="4"
          height="9"
          rx="1"
          className="fill-foreground transition-transform duration-150 group-hover:-translate-y-0.5"
        />
        <rect
          x="9"
          y="8"
          width="4"
          height="14"
          rx="1"
          className="fill-primary transition-transform duration-150 delay-75 group-hover:-translate-y-0.5"
        />
        <rect
          x="16"
          y="3"
          width="4"
          height="19"
          rx="1"
          className="fill-foreground transition-transform duration-150 delay-100 group-hover:-translate-y-0.5"
        />
        <path
          d="M1 12H6L9.5 6L13.5 16L17 10H23"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="brand-ecg-path text-pulse-live"
        />
      </svg>
      {showWordmark && (
        <span className="font-heading text-xl leading-[26px] font-semibold tracking-[-0.02em] text-foreground">
          RankPulse
        </span>
      )}
    </Link>
  );
}

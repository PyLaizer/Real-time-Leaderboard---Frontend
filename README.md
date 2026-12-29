# RankPulse — Real-Time Leaderboard Frontend

Web application for **RankPulse**, a real-time competitive coding quiz and leaderboard platform built with Next.js App Router, React 19, Tailwind CSS v4, TanStack Query, and Socket.IO.

## Features

- **Real-Time Leaderboard Arena (`/`)**
  - Global and per-topic leaderboards across `All-Time`, `Daily`, `Weekly`, and `Monthly` UTC windows with custom UTC date navigation.
  - Stepped Olympic Top-3 podium (`#1 > #2 > #3`), paginated standings table, live Socket.IO `leaderboard.updated` in-place Top-20 cache patching, sticky **Your Rank & Around Me** panel, and coalesced global `rank.changed` toasts.
- **Competitive Coding Quiz Arena (`/quizzes`, `/quizzes/[slug]`)**
  - Filterable quiz catalog by topic and difficulty (`EASY`, `MEDIUM`, `HARD`).
  - Pre-start briefing, active timed quiz runner with countdown bar, monospace code snippet blocks, WAI-ARIA `radiogroup` with keyboard shortcuts (`1–6`, arrow keys), numbered question map, automatic timeout submission, and server-graded results breakdown (`baseScore`, `speedBonus`, `scoreDelta`, and personal-best highlights).
- **Historical Reports & Performance Telemetry (`/reports`)**
  - URL-synced UTC date range (`7D`, `30D`, `90D`, or custom `YYYY-MM-DD` up to 366 days), Top Players report with formula-safe CSV export, Topics Summary cards, and authenticated **My Stats** telemetry.
- **Admin Studio (`/admin`)**
  - `ADMIN`-guarded workspace with guest login redirect and `403 Access Restricted` view for non-admin accounts.
  - Quick Topic creator with auto-generated kebab-case slugs (with manual override) and a dynamic multi-question Quiz Builder (1–50 questions, optional code snippets, 2–6 answer options, draft or immediate publish).
- **Authentication & Player Profiles (`/login`, `/register`, `/profile`, `/players/[username]`)**
  - In-memory JWT `accessToken` + `localStorage` rotating `refreshToken` with single-flight `401` refresh-and-retry.
  - Profile editing, paginated score history, single-device and all-device session sign-out, and public player telemetry pages.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Cache Components, Turbopack) & React 19 (Strict TypeScript)
- **Package Manager:** `pnpm` (`pnpm@12.26.0`)
- **Styling & UI:** Tailwind CSS v4, `shadcn/ui` primitives, `lucide-react`, `motion`, `sonner`, `next-themes` (Light & Dark modes)
- **Design System:** **RankPulse — Swiss Editorial Precision** (`Space Grotesk` headings, `Inter` body/UI, `JetBrains Mono` tabular telemetry, sharp `0px` structural corners)
- **Data & Real-Time:** TanStack Query v5, `socket.io-client` (`/leaderboard` namespace), `react-hook-form` + `zod`
- **Testing:** Vitest 5, React Testing Library, `jsdom`, `@testing-library/user-event`

## Quick Start

### Prerequisites

- Node.js `>= 22`
- `pnpm` (`corepack enable`)
- Running **Real-Time Leaderboard Backend** (default `http://localhost:3000`)

### Local Setup

```bash
# 1. Copy environment variables
cp .env.example .env.local

# 2. Install dependencies
pnpm install

# 3. Start development server on http://localhost:3001
pnpm run dev
```

### Environment Variables

| Variable | Required | Default | Description |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:3000` | Base URL for the NestJS REST API |
| `NEXT_PUBLIC_WS_URL` | Yes | `http://localhost:3000` | Base URL for the Socket.IO server (`/leaderboard` namespace) |

## Route Map

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Hybrid landing hero + live real-time leaderboard dashboard |
| `/quizzes` | Public | Filterable coding quiz catalog |
| `/quizzes/[slug]` | Public / Auth to submit | Quiz briefing, timed runner, and server-graded results |
| `/reports` | Public (`My Stats` requires Auth) | Historical Top Players, CSV export, Topics Summary, and My Stats |
| `/admin` | `ADMIN` only | Topic creator and dynamic Quiz builder |
| `/profile` | Authenticated | Standing summary, paginated score history, and account settings |
| `/players/[username]` | Public | Public player profile, global standing, and topic breakdown |
| `/login`, `/register` | Guest | Sign in and account registration |

## Scripts & Quality Checks

```bash
# Development server (port 3001)
pnpm run dev

# Production build & start
pnpm run build
pnpm run start

# Linting, formatting, and static typechecking
pnpm run lint
pnpm run format:check
pnpm run typecheck

# Unit & component tests (Vitest + Testing Library)
pnpm run test
pnpm run test:watch
```

## CI Pipeline

GitHub Actions (`.github/workflows/ci.yml`) runs on every push to `main` and pull request:

1. `pnpm install --frozen-lockfile`
2. `pnpm run lint`
3. `pnpm run format:check`
4. `pnpm run typecheck`
5. `pnpm run test`
6. `pnpm run build`

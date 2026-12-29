import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReportsView } from "@/components/reports/reports-view";
import { reportsApi } from "@/lib/api/reports";
import { topicsApi } from "@/lib/api/topics";

const replaceMock = vi.fn();
let currentParams = new URLSearchParams("from=2026-12-22&to=2026-12-28&limit=10");

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: replaceMock, push: vi.fn() }),
  usePathname: () => "/reports",
  useSearchParams: () => currentParams,
}));

vi.mock("@/providers/auth-provider", () => ({
  useAuth: () => ({
    user: null,
    isAuthenticated: false,
    isInitializing: false,
  }),
}));

function renderReports() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ReportsView />
    </QueryClientProvider>,
  );
}

describe("ReportsView", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    currentParams = new URLSearchParams("from=2026-12-22&to=2026-12-28&limit=10");
    vi.spyOn(topicsApi, "list").mockResolvedValue([
      { id: "t1", slug: "algorithms", name: "Algorithms", description: null, quizCount: 3 },
    ]);
    vi.spyOn(reportsApi, "getTopPlayers").mockResolvedValue({
      from: "2026-12-22",
      to: "2026-12-28",
      topicSlug: null,
      limit: 10,
      entries: [],
    });
  });

  it("shows an inline validation error and disables Export CSV when start date is after end date", async () => {
    renderReports();

    const startInput = screen.getByLabelText("Start date UTC");
    fireEvent.change(startInput, { target: { value: "2026-12-30" } });

    expect(
      await screen.findByText("Start date must be on or before the end date."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Export CSV/i })).toBeDisabled();
  });

  it("updates URL query to tab=me when clicking My Stats", async () => {
    const user = userEvent.setup();
    renderReports();

    await user.click(screen.getByRole("tab", { name: "My Stats" }));

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith(
        expect.stringContaining("tab=me"),
        expect.objectContaining({ scroll: false }),
      );
    });
  });

  it("renders the guest sign-in CTA when viewing the My Stats tab", () => {
    currentParams = new URLSearchParams("tab=me");
    renderReports();

    expect(screen.getByText(/Sign in to view your performance telemetry/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute(
      "href",
      "/login?next=%2Freports%3Ftab%3Dme",
    );
  });
});

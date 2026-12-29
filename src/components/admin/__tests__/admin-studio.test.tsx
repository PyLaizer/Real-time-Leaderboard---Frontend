import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AdminStudioView } from "@/components/admin/admin-studio-view";
import { CreateTopicForm } from "@/components/admin/create-topic-form";
import { topicsApi } from "@/lib/api/topics";

const replaceMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: replaceMock,
    push: vi.fn(),
  }),
}));

const useAuthMock = vi.fn();
vi.mock("@/providers/auth-provider", () => ({
  useAuth: () => useAuthMock(),
}));

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("AdminStudioView role guard", () => {
  beforeEach(() => {
    replaceMock.mockReset();
    useAuthMock.mockReset();
  });

  it("redirects unauthenticated guests to /login?next=%2Fadmin", async () => {
    useAuthMock.mockReturnValue({
      user: null,
      isAuthenticated: false,
      isInitializing: false,
    });

    renderWithQuery(<AdminStudioView />);

    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith("/login?next=%2Fadmin");
    });
  });

  it("renders a 403 Access Restricted screen for non-ADMIN users", () => {
    useAuthMock.mockReturnValue({
      user: {
        id: "u1",
        username: "ada_dev",
        email: "ada@example.com",
        displayName: "Ada Lovelace",
        role: "USER",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      isAuthenticated: true,
      isInitializing: false,
    });

    renderWithQuery(<AdminStudioView />);

    expect(screen.getByText(/403 · Access Restricted/i)).toBeInTheDocument();
    expect(screen.getByText(/Admin permissions required/i)).toBeInTheDocument();
  });
});

describe("CreateTopicForm", () => {
  it("auto-generates kebab-case slug and omits empty optional description on submit", async () => {
    const user = userEvent.setup();
    const createSpy = vi.spyOn(topicsApi, "create").mockResolvedValueOnce({
      id: "t1",
      slug: "distributed-systems",
      name: "Distributed Systems",
      description: null,
      quizCount: 0,
    });

    renderWithQuery(<CreateTopicForm />);

    const nameInput = screen.getByLabelText(/Topic Name/i);
    const slugInput = screen.getByLabelText(/Slug/i);

    await user.type(nameInput, "Distributed Systems");
    expect(slugInput).toHaveValue("distributed-systems");

    await user.click(screen.getByRole("button", { name: /Create Topic/i }));

    await waitFor(() => {
      expect(createSpy).toHaveBeenCalledWith({
        name: "Distributed Systems",
        slug: "distributed-systems",
      });
    });
  });
});

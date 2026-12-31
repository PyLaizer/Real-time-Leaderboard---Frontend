import * as React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ManageQuizzesPanel } from "@/components/admin/manage-quizzes-panel";
import { ApiError } from "@/lib/api-client";
import { quizzesApi } from "@/lib/api/quizzes";
import type {
  AdminQuizDetailDto,
  PaginatedQuizzesResponseDto,
  TopicResponseDto,
} from "@/types/api";

const MOCK_TOPICS: TopicResponseDto[] = [
  { id: "t1", slug: "algorithms", name: "Algorithms", description: null, quizCount: 1 },
];

const DRAFT_QUIZ_SUMMARY = {
  id: "q1",
  slug: "dp-patterns",
  title: "Dynamic Programming Patterns",
  description: "Memoization & tabulation",
  difficulty: "MEDIUM" as const,
  timeLimitSeconds: 300,
  isPublished: false,
  questionCount: 1,
  topic: { id: "t1", slug: "algorithms", name: "Algorithms" },
  createdAt: "2026-12-28T10:00:00.000Z",
};

const PUBLISHED_QUIZ_SUMMARY = {
  id: "q2",
  slug: "graph-basics",
  title: "Graph Traversal Basics",
  description: "BFS and DFS",
  difficulty: "EASY" as const,
  timeLimitSeconds: 180,
  isPublished: true,
  questionCount: 1,
  topic: { id: "t1", slug: "algorithms", name: "Algorithms" },
  createdAt: "2026-12-20T10:00:00.000Z",
};

const MOCK_LIST: PaginatedQuizzesResponseDto = {
  items: [DRAFT_QUIZ_SUMMARY, PUBLISHED_QUIZ_SUMMARY],
  total: 2,
  page: 1,
  limit: 10,
};

const DRAFT_DETAIL: AdminQuizDetailDto = {
  ...DRAFT_QUIZ_SUMMARY,
  questions: [
    {
      id: "ques-1",
      prompt: "What is the complexity of iterative Fibonacci?",
      codeSnippet: null,
      options: ["O(2^n)", "O(n) time, O(1) space"],
      points: 100,
      orderIndex: 0,
      correctOptionIndex: 1,
    },
  ],
};

const PUBLISHED_DETAIL: AdminQuizDetailDto = {
  ...PUBLISHED_QUIZ_SUMMARY,
  questions: [
    {
      id: "ques-2",
      prompt: "Which structure drives BFS?",
      codeSnippet: null,
      options: ["Queue", "Stack"],
      points: 100,
      orderIndex: 0,
      correctOptionIndex: 0,
    },
  ],
};

function renderPanel() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <ManageQuizzesPanel topics={MOCK_TOPICS} onSwitchToCreate={vi.fn()} />
    </QueryClientProvider>,
  );
}

describe("ManageQuizzesPanel & QuizInspectorCard", () => {
  it("loads admin quiz list, displays answer key audit, and publishes a draft quiz", async () => {
    const user = userEvent.setup();
    vi.spyOn(quizzesApi, "listAdmin").mockResolvedValue(MOCK_LIST);
    vi.spyOn(quizzesApi, "getAdminBySlug").mockResolvedValue(DRAFT_DETAIL);
    const updateSpy = vi
      .spyOn(quizzesApi, "update")
      .mockResolvedValue({ ...DRAFT_DETAIL, isPublished: true });

    renderPanel();

    expect(await screen.findByText("Dynamic Programming Patterns")).toBeInTheDocument();
    expect(await screen.findByText(/Correct: B · O\(n\) time, O\(1\) space/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Publish Quiz Live/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith("dp-patterns", { isPublished: true });
    });
  });

  it("supports two-step deletion for drafts and disables deletion for published quizzes", async () => {
    const user = userEvent.setup();
    vi.spyOn(quizzesApi, "listAdmin").mockResolvedValue(MOCK_LIST);
    vi.spyOn(quizzesApi, "getAdminBySlug").mockImplementation(async (slug) =>
      slug === "graph-basics" ? PUBLISHED_DETAIL : DRAFT_DETAIL,
    );
    const removeSpy = vi.spyOn(quizzesApi, "remove").mockResolvedValue(undefined);

    renderPanel();

    // Draft quiz is selected by default -> two-step delete works
    const deleteBtn = await screen.findByRole("button", { name: /^Delete Quiz$/i });
    expect(deleteBtn).toBeEnabled();
    await user.click(deleteBtn);
    await user.click(screen.getByRole("button", { name: /Confirm Delete/i }));

    await waitFor(() => {
      expect(removeSpy).toHaveBeenCalledWith("dp-patterns");
    });

    // Switch to published quiz -> Delete Quiz must be disabled
    await user.click(screen.getByText("Graph Traversal Basics"));
    expect(await screen.findByText(/Correct: A · Queue/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Delete Quiz$/i })).toBeDisabled();
  });

  it("submits PATCH metadata changes with description: null when cleared", async () => {
    const user = userEvent.setup();
    vi.spyOn(quizzesApi, "listAdmin").mockResolvedValue(MOCK_LIST);
    vi.spyOn(quizzesApi, "getAdminBySlug").mockResolvedValue(DRAFT_DETAIL);
    const updateSpy = vi.spyOn(quizzesApi, "update").mockResolvedValue({
      ...DRAFT_DETAIL,
      title: "DP Mastery",
      description: null,
    });

    renderPanel();

    const titleInput = await screen.findByLabelText(/Quiz Title/i);
    const descInput = screen.getByLabelText(/Description/i);

    await user.clear(titleInput);
    await user.type(titleInput, "DP Mastery");
    await user.clear(descInput);
    await user.click(screen.getByRole("button", { name: /Save Metadata Changes/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith("dp-patterns", {
        title: "DP Mastery",
        description: null,
        difficulty: "MEDIUM",
        timeLimitSeconds: 300,
      });
    });
  });

  it("displays an inline error when DELETE returns 409 Conflict for existing submissions", async () => {
    const user = userEvent.setup();
    vi.spyOn(quizzesApi, "listAdmin").mockResolvedValue(MOCK_LIST);
    vi.spyOn(quizzesApi, "getAdminBySlug").mockResolvedValue(DRAFT_DETAIL);
    vi.spyOn(quizzesApi, "remove").mockRejectedValue(
      new ApiError({
        statusCode: 409,
        error: "Conflict",
        message: "Quizzes with existing submissions cannot be deleted",
        path: "/quizzes/dp-patterns",
        timestamp: "2026-12-31T10:00:00.000Z",
      }),
    );

    renderPanel();

    await user.click(await screen.findByRole("button", { name: /^Delete Quiz$/i }));
    await user.click(screen.getByRole("button", { name: /Confirm Delete/i }));

    expect(
      await screen.findByText(/Quizzes with existing submissions cannot be deleted/i),
    ).toBeInTheDocument();
  });
});

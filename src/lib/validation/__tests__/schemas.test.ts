import { describe, expect, it } from "vitest";
import {
  createQuizSchema,
  createTopicSchema,
  slugify,
  toCreateQuizPayload,
  toCreateTopicPayload,
  toUpdateQuizPayload,
  updateQuizSchema,
} from "@/lib/validation/admin";
import { loginSchema, registerSchema } from "@/lib/validation/auth";

describe("auth validation schemas", () => {
  it("validates login credentials", () => {
    expect(loginSchema.safeParse({ identifier: "ada_dev", password: "secret" }).success).toBe(true);
    expect(loginSchema.safeParse({ identifier: "   ", password: "" }).success).toBe(false);
  });

  it("rejects register payloads when passwords do not match", () => {
    const result = registerSchema.safeParse({
      username: "ada_dev",
      email: "ada@example.com",
      displayName: "Ada Lovelace",
      password: "Password123!",
      confirmPassword: "DifferentPassword!",
    });
    expect(result.success).toBe(false);
  });
});

describe("admin validation schemas & payload sanitizers", () => {
  it("slugifies arbitrary titles into strict kebab-case", () => {
    expect(slugify("Dynamic Programming & Trees!")).toBe("dynamic-programming-trees");
    expect(slugify("  C++  Memory  Model  ")).toBe("c-memory-model");
    expect(slugify("a".repeat(80), 64)).toHaveLength(64);
  });

  it("omits empty optional topic description before POST", () => {
    const parsed = createTopicSchema.parse({
      name: "  Distributed Systems  ",
      slug: "distributed-systems",
      description: "   ",
    });
    const payload = toCreateTopicPayload(parsed);
    expect(payload).toEqual({
      name: "Distributed Systems",
      slug: "distributed-systems",
    });
    expect("description" in payload).toBe(false);
  });

  it("rejects out-of-bounds correctOptionIndex and preserves codeSnippet indentation", () => {
    const badQuiz = createQuizSchema.safeParse({
      topicSlug: "algorithms",
      title: "Graph Traversal",
      slug: "graph-traversal",
      description: "",
      difficulty: "MEDIUM",
      timeLimitSeconds: 300,
      isPublished: true,
      questions: [
        {
          prompt: "Which traversal uses a queue?",
          codeSnippet: "",
          options: [{ text: "BFS" }, { text: "DFS" }],
          correctOptionIndex: 2,
          points: 100,
        },
      ],
    });
    expect(badQuiz.success).toBe(false);

    const validQuiz = createQuizSchema.parse({
      topicSlug: "algorithms",
      title: "Graph Traversal",
      slug: "graph-traversal",
      description: "   ",
      difficulty: "HARD",
      timeLimitSeconds: 300,
      isPublished: false,
      questions: [
        {
          prompt: "What is the complexity?",
          codeSnippet: "  for (let i = 0; i < n; i++) {\n    sum += i;\n  }   \n",
          options: [{ text: "O(n)" }, { text: "O(1)" }],
          correctOptionIndex: 0,
          points: 150,
        },
      ],
    });

    const payload = toCreateQuizPayload(validQuiz);
    expect("description" in payload).toBe(false);
    expect(payload.questions[0].codeSnippet).toBe(
      "  for (let i = 0; i < n; i++) {\n    sum += i;\n  }",
    );
    expect(payload.questions[0].options).toEqual(["O(n)", "O(1)"]);
  });

  it('rejects reserved quiz slug "admin"', () => {
    const result = createQuizSchema.safeParse({
      topicSlug: "algorithms",
      title: "Admin Challenge",
      slug: "admin",
      description: "",
      difficulty: "EASY",
      timeLimitSeconds: 120,
      isPublished: true,
      questions: [
        {
          prompt: "Sample question prompt?",
          options: [{ text: "Yes" }, { text: "No" }],
          correctOptionIndex: 0,
          points: 100,
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("maps blank description to null in UpdateQuizDto", () => {
    const cleared = toUpdateQuizPayload(
      updateQuizSchema.parse({
        title: "  Updated Quiz Title  ",
        description: "   ",
        difficulty: "HARD",
        timeLimitSeconds: 420,
      }),
    );
    expect(cleared).toEqual({
      title: "Updated Quiz Title",
      description: null,
      difficulty: "HARD",
      timeLimitSeconds: 420,
    });

    const populated = toUpdateQuizPayload(
      updateQuizSchema.parse({
        title: "Updated Quiz Title",
        description: "  New summary  ",
        difficulty: "EASY",
        timeLimitSeconds: 180,
      }),
    );
    expect(populated.description).toBe("New summary");
  });
});

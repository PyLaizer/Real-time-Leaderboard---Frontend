import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TopPodium } from "@/components/leaderboard/top-podium";
import type { LeaderboardEntryDto } from "@/types/api";

const SAMPLE_ENTRIES: LeaderboardEntryDto[] = [
  {
    rank: 1,
    userId: "u1",
    username: "mcruz",
    displayName: "Mateo Cruz",
    score: 2480,
  },
  {
    rank: 2,
    userId: "u2",
    username: "ada_dev",
    displayName: "Ada Lovelace",
    score: 2310,
  },
  {
    rank: 3,
    userId: "u3",
    username: "ltorvalds",
    displayName: "Linus Torvalds",
    score: 2040,
  },
];

describe("TopPodium", () => {
  it("renders all three podium slots, highlights the current user, and shows live delta", () => {
    render(
      <TopPodium
        entries={SAMPLE_ENTRIES}
        currentUserId="u2"
        highlightedUserId="u1"
        lastScoreDelta={180}
      />,
    );

    expect(screen.getByLabelText("Top 3 podium")).toBeInTheDocument();
    expect(screen.getByText("Mateo Cruz")).toBeInTheDocument();
    expect(screen.getByText("Ada Lovelace")).toBeInTheDocument();
    expect(screen.getByText("Linus Torvalds")).toBeInTheDocument();
    expect(screen.getByText("(You)")).toBeInTheDocument();
    expect(screen.getByText("+180 pts")).toBeInTheDocument();
    expect(screen.getByText("2,480 pts")).toBeInTheDocument();
  });

  it("renders placeholder slots when fewer than 3 players exist", () => {
    render(<TopPodium entries={[SAMPLE_ENTRIES[0]]} />);
    expect(screen.getAllByText("Open podium spot")).toHaveLength(2);
  });

  it("returns null when entries are empty", () => {
    const { container } = render(<TopPodium entries={[]} />);
    expect(container.firstChild).toBeNull();
  });
});

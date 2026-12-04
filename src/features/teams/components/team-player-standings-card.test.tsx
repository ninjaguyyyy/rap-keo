import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import type { TeamPlayerStandingRow } from "../queries";
import { TeamPlayerStandingsCard } from "./team-player-standings-card";

const row: TeamPlayerStandingRow = {
  userId: "00000000-0000-4000-8000-00000000000a",
  name: "Anh A",
  jerseyNumber: 7,
  hometown: "Hà Nội",
  rank: 1,
  goals: 2,
  assists: 1,
  saves: 1,
  matches: 3,
  points: 6,
  pointsPerMatch: 2,
};

describe("TeamPlayerStandingsCard", () => {
  it("shows save statistics in Full mode without any MVP column or copy", async () => {
    const user = userEvent.setup();
    render(<TeamPlayerStandingsCard rows={[row]} />);

    await user.click(screen.getByRole("button", { name: "Full" }));

    expect(screen.getByRole("columnheader", { name: "Save" })).toBeInTheDocument();
    expect(screen.queryByRole("columnheader", { name: "MVP" })).not.toBeInTheDocument();
    expect(screen.queryByText(/MVP/i)).not.toBeInTheDocument();
    expect(screen.getByText("🏟️ Nội bộ: 🥇 Thắng +3 · 😮‍💨 Không thắng +1")).toBeInTheDocument();
    expect(screen.getByText("⚔️ Đá kèo: ⚽ Bàn ×2 · 🎯 Kiến tạo ×1 · 🧤 Save ×1 (không có điểm tham gia)"))
      .toBeInTheDocument();
  });
});

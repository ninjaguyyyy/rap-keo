import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TeamAvatar } from "./team-avatar";
import { TeamCard } from "./team-card";
import { TeamLogo } from "./team-logo";

const team = {
  id: "team-1",
  name: "FC Sấm Sét",
  ownerId: "owner-1",
  skillTier: "AVERAGE" as const,
  primaryColor: "PURPLE_STORM",
  homeArea: null,
  logoUrl: null,
  coverUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  createdAt: new Date("2026-01-01"),
  updatedAt: new Date("2026-01-01"),
};

function imageSource(container: HTMLElement) {
  return decodeURIComponent(container.querySelector("img")?.getAttribute("src") ?? "");
}

describe("TeamLogo", () => {
  it.each([null, "", "  "])("uses the default logo when the team logo is %j", (imageUrl) => {
    const { container } = render(<TeamLogo name="FC Sấm Sét" imageUrl={imageUrl} />);
    expect(imageSource(container)).toContain("/logo-with-background.png");
    expect(container.firstElementChild).toHaveClass("rounded-full", "overflow-hidden");
  });

  it("uses the team's own logo when present", () => {
    const { container } = render(<TeamLogo name="FC Sấm Sét" imageUrl="/team-logo.png" />);
    expect(imageSource(container)).toContain("/team-logo.png");
    expect(imageSource(container)).not.toContain("/logo-with-background.png");
  });

  it("keeps the player avatar's initial fallback unchanged", () => {
    const { container } = render(<TeamAvatar name="Đức" />);
    expect(container).toHaveTextContent("Đ");
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("uses the default and custom logos in team cards", () => {
    const { container, rerender } = render(<TeamCard team={team} />);
    expect(imageSource(container)).toContain("/logo-with-background.png");
    rerender(<TeamCard team={{ ...team, logoUrl: "/team-logo.png" }} />);
    expect(imageSource(container)).toContain("/team-logo.png");
  });
});

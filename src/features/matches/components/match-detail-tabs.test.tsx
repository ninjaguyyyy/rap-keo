import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/matches/match-1",
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("server-only", () => ({}));
vi.mock("./update-match-result-dialog", () => ({ UpdateMatchResultDialog: () => null }));
vi.mock("./mvp-vote-panel", () => ({ MvpVotePanel: () => null }));
vi.mock("./delete-match-button", () => ({ DeleteMatchButton: () => null }));
vi.mock("./match-squad-panel", () => ({ MatchSquadPanel: () => null }));
vi.mock("./edit-needed-players-dialog", () => ({ EditNeededPlayersDialog: () => null }));
vi.mock("../public-match-flow-actions", () => ({
  seedMatchSquad: vi.fn(async () => ({ ok: true })),
  createMatchMvpSession: vi.fn(async () => ({ ok: true })),
}));

import { MatchDetailTabs } from "./match-detail-tabs";

describe("MatchDetailTabs", () => {
  it("renders the common overview tab with safe member names", () => {
    render(
      <MatchDetailTabs
        match={{
          id: "match-1",
          status: "OPEN",
          matchType: "INTERNAL",
          fieldType: "F7",
          playTimes: [],
          playerStats: [],
        } as never}
        canEdit={false}
        canDelete={false}
        canSeedSquad={false}
        canCreateMvpSession={false}
        members={[{
          userId: "member-1",
          role: "MEMBER",
          name: "Thành viên",
          jerseyNumber: null,
          hometown: null,
          avatarUrl: null,
        }]}
        resultMembers={[]}
        initialTab="overview"
        mvpVote={{
          hasSession: false,
          isOwner: false,
          isClosed: false,
          expiresAt: null,
          winnerUserId: null,
          candidates: [],
          identityVoterCandidates: [],
          voteCounts: [],
          initialCandidateUserId: null,
          canVoteAsLoggedMember: false,
          allowIdentityVoteWithoutLogin: false,
          initialVoterUserId: null,
        }}
        squad={{
          isInternal: true,
          canManage: false,
          teamMembers: [],
          members: [],
        }}
      />,
    );
    expect(screen.getByText("Tổng quan")).toBeTruthy();
  });

  it("shows owner-only squad seeding and member MVP initialization, but hides both from guests", () => {
    const baseProps = {
      match: {
        id: "match-1",
        status: "OPEN",
        matchType: "INTERNAL",
        fieldType: "F7",
        playTimes: [],
        playerStats: [],
      } as never,
      canEdit: false,
      canDelete: false,
      members: [],
      resultMembers: [],
      mvpVote: {
        hasSession: false,
        isOwner: false,
        isClosed: false,
        expiresAt: null,
        winnerUserId: null,
        candidates: [],
        identityVoterCandidates: [],
        voteCounts: [],
        initialCandidateUserId: null,
        canVoteAsLoggedMember: false,
        allowIdentityVoteWithoutLogin: false,
        initialVoterUserId: null,
      },
      squad: { isInternal: true, canManage: false, teamMembers: [], members: [] },
    };

    const owner = render(
      <MatchDetailTabs
        {...baseProps}
        canSeedSquad
        canCreateMvpSession
        initialTab="squad"
      />,
    );
    expect(screen.getByTestId("match-squad-seed-button")).toBeTruthy();
    owner.unmount();

    render(
      <MatchDetailTabs
        {...baseProps}
        canSeedSquad={false}
        canCreateMvpSession
        initialTab="mvp"
      />,
    );
    expect(screen.getByTestId("match-mvp-create-button")).toBeTruthy();
  });

  it("does not render owner/member action controls for guests", () => {
    render(
      <MatchDetailTabs
        match={{
          id: "match-1",
          status: "OPEN",
          matchType: "INTERNAL",
          fieldType: "F7",
          playTimes: [],
          playerStats: [],
        } as never}
        canEdit={false}
        canDelete={false}
        canSeedSquad={false}
        canCreateMvpSession={false}
        members={[]}
        resultMembers={[]}
        initialTab="mvp"
        mvpVote={{
          hasSession: false,
          isOwner: false,
          isClosed: false,
          expiresAt: null,
          winnerUserId: null,
          candidates: [],
          identityVoterCandidates: [],
          voteCounts: [],
          initialCandidateUserId: null,
          canVoteAsLoggedMember: false,
          allowIdentityVoteWithoutLogin: false,
          initialVoterUserId: null,
        }}
        squad={{ isInternal: true, canManage: false, teamMembers: [], members: [] }}
      />,
    );
    expect(screen.queryByTestId("match-mvp-create-button")).toBeNull();
    expect(screen.queryByTestId("match-squad-seed-button")).toBeNull();
  });
});

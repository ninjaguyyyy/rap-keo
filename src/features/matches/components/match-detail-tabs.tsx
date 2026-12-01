"use client";

// Tabs trên trang chi tiết trận /matches/[id]. Mirror team-detail-tabs (underline).
// Tab "Tổng quan" có card info match + nút "Cập nhật kết quả" (owner/member) +
// section bàn đã ghi (nếu COMPLETED). Đội hình / Thống kê placeholder "Sắp có".
import { useMemo, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTab, TabsPanel } from "@/components/ui/tabs";
import { MapPinIcon } from "./card-shared";
import {
  fieldTypeLabels,
  formatPlayTimes,
  matchStatusLabels,
  matchTypeLabels,
} from "../labels";
import type { MatchDetail } from "../queries";
import { resolveMatchVenueLabel } from "../venue-label";
import type { InternalSquadSide } from "@/generated/prisma/enums";
import { UpdateMatchResultDialog } from "./update-match-result-dialog";
import { MvpVotePanel } from "./mvp-vote-panel";
import { DeleteMatchButton } from "./delete-match-button";
import { MatchSquadPanel } from "./match-squad-panel";
import { EditNeededPlayersDialog } from "./edit-needed-players-dialog";
import {
  createMatchMvpSession,
  seedMatchSquad,
} from "../public-match-flow-actions";

type TabId = "overview" | "mvp" | "squad" | "stats";

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Tổng quan" },
  { id: "mvp", label: "MVP" },
  { id: "squad", label: "Đội hình" },
  { id: "stats", label: "Thống kê" },
];

type MatchMvpVoteTabData = {
  hasSession: boolean;
  isOwner: boolean;
  isClosed: boolean;
  expiresAt: string | null;
  winnerUserId: string | null;
  candidates: { userId: string; name: string }[];
  identityVoterCandidates: { userId: string; name: string }[];
  voteCounts: { candidateUserId: string; count: number }[];
  initialCandidateUserId: string | null;
  canVoteAsLoggedMember: boolean;
  allowIdentityVoteWithoutLogin: boolean;
  initialVoterUserId: string | null;
};

type MatchSquadTabData = {
  isInternal: boolean;
  canManage: boolean;
  teamMembers: {
    userId: string;
    name: string;
    jerseyNumber: number | null;
    hometown: string | null;
    avatarUrl: string | null;
  }[];
  members: {
    userId: string;
    name: string;
    isGuest: boolean;
    internalSide: InternalSquadSide | null;
  }[];
};

type SafeTeamMember = {
  userId: string;
  role: "OWNER" | "MEMBER";
  name: string;
  jerseyNumber: number | null;
  hometown: string | null;
  avatarUrl: string | null;
};

type KeyEventMetric = "goals" | "assists" | "saves";
type KeyEventRow = {
  metric: KeyEventMetric;
  icon: string;
  homeText: string | null;
  awayText: string | null;
};

export function MatchDetailTabs({
  match,
  canEdit,
  canDelete,
  canSeedSquad,
  canCreateMvpSession,
  members,
  resultMembers,
  initialTab,
  mvpVote,
  squad,
}: {
  match: MatchDetail;
  canEdit: boolean;
  canDelete: boolean;
  canSeedSquad: boolean;
  canCreateMvpSession: boolean;
  members: SafeTeamMember[];
  resultMembers: SafeTeamMember[];
  initialTab: TabId;
  mvpVote: MatchMvpVoteTabData;
  squad: MatchSquadTabData;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isSeedingSquad, startSeedingSquad] = useTransition();
  const [isCreatingMvp, startCreatingMvp] = useTransition();
  const [squadActionMessage, setSquadActionMessage] = useState<string | null>(null);
  const [mvpActionMessage, setMvpActionMessage] = useState<string | null>(null);
  const venue = resolveMatchVenueLabel(match);
  const isCompleted = match.status === "COMPLETED";
  const tabValue = initialTab;
  const currentQuery = useMemo(() => searchParams.toString(), [searchParams]);
  const memberNameByUserId = useMemo(
    () =>
      new Map(
        members.map((member) => [
          member.userId,
          member.name,
        ]),
      ),
    [members],
  );
  const internalSideByUserId = useMemo(
    () =>
      new Map(
        squad.members.map((member) => [member.userId, member.internalSide]),
      ),
    [squad.members],
  );
  const teamMemberByUserId = useMemo(
    () =>
      new Map(
        squad.teamMembers.map((member) => [member.userId, member]),
      ),
    [squad.teamMembers],
  );
  const mvpLineupCandidates = useMemo(
    () =>
      mvpVote.candidates.map((candidate) => {
        const teamMember = teamMemberByUserId.get(candidate.userId);
        return {
          userId: candidate.userId,
          name: candidate.name,
          jerseyNumber: teamMember?.jerseyNumber ?? null,
          avatarUrl: teamMember?.avatarUrl ?? null,
          internalSide: internalSideByUserId.get(candidate.userId) ?? null,
        };
      }),
    [internalSideByUserId, mvpVote.candidates, teamMemberByUserId],
  );
  const keyEventRows = useMemo<KeyEventRow[]>(() => {
    const homeStats: Array<{
      name: string;
      goals: number;
      assists: number;
      saves: number;
    }> = [];
    const awayStats: Array<{
      name: string;
      goals: number;
      assists: number;
      saves: number;
    }> = [];
    for (const stat of match.playerStats) {
      const userId = stat.userId;
      const name = userId
        ? (memberNameByUserId.get(userId) ?? "—")
        : "Khách";
      const side = squad.isInternal
        && userId != null
        && internalSideByUserId.get(userId) === "SIDE_B"
        ? "away"
        : "home";
      const target = side === "home" ? homeStats : awayStats;
      target.push({
        name,
        goals: stat.goals,
        assists: stat.assists,
        saves: stat.saves,
      });
    }

    const toSummary = (list: typeof homeStats, metric: KeyEventMetric) => {
      const lines = list
        .filter((entry) => entry[metric] > 0)
        .map((entry) =>
          entry[metric] > 1
            ? `${entry.name} ×${entry[metric]}`
            : entry.name,
        );
      return lines.length > 0 ? lines.join(", ") : null;
    };

    const rows: KeyEventRow[] = [
      {
        metric: "goals",
        icon: "⚽",
        homeText: toSummary(homeStats, "goals"),
        awayText: toSummary(awayStats, "goals"),
      },
      {
        metric: "assists",
        icon: "🅰",
        homeText: toSummary(homeStats, "assists"),
        awayText: toSummary(awayStats, "assists"),
      },
      {
        metric: "saves",
        icon: "🧤",
        homeText: toSummary(homeStats, "saves"),
        awayText: toSummary(awayStats, "saves"),
      },
    ];
    return rows.filter((row) => row.homeText || row.awayText);
  }, [internalSideByUserId, match.playerStats, memberNameByUserId, squad.isInternal]);

  function handleSeedSquad() {
    setSquadActionMessage(null);
    startSeedingSquad(async () => {
      const result = await seedMatchSquad(match.id);
      setSquadActionMessage(
        result.ok ? "Đã thiết lập đội hình trận." : (result.error ?? "Không thể thiết lập đội hình trận."),
      );
      if (result.ok) router.refresh();
    });
  }

  function handleCreateMvpSession() {
    setMvpActionMessage(null);
    startCreatingMvp(async () => {
      const result = await createMatchMvpSession(match.id);
      setMvpActionMessage(
        result.ok ? "Đã khởi tạo hoặc đổi phiên vote MVP." : (result.error ?? "Không thể khởi tạo phiên vote MVP."),
      );
      if (result.ok) router.refresh();
    });
  }

  function handleTabChange(nextTab: string) {
    const params = new URLSearchParams(currentQuery);
    const tab = nextTab as TabId;
    if (tab === "overview") {
      params.delete("tab");
    } else {
      params.set("tab", tab);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  return (
    <Tabs value={tabValue} onValueChange={handleTabChange} className="gap-4">
      <TabsList data-testid="match-detail-tabs-list">
        {TABS.map(({ id, label }) => (
          <TabsTab key={id} value={id} data-testid={`match-detail-tab-${id}`}>
            {label}
          </TabsTab>
        ))}
      </TabsList>

      {/* Tổng quan: card info match. */}
      <TabsPanel value="overview" className="flex flex-col gap-4">
        <Card className="gap-0 overflow-hidden border border-line/80 bg-surface p-0 shadow-sm">
          <div className="flex flex-col gap-3 p-4">
            {/* Badge loại kèo + trạng thái + loại sân. */}
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{matchTypeLabels[match.matchType]}</Badge>
              <Badge variant="outline">{fieldTypeLabels[match.fieldType]}</Badge>
              <Badge variant="outline">{matchStatusLabels[match.status]}</Badge>
            </div>

            {/* Sân. */}
            <p className="inline-flex items-center gap-1 text-sm text-ink-muted">
              <MapPinIcon />
              {venue}
            </p>

            {/* Giờ đá. */}
            <p className="text-base font-bold leading-tight text-ink">
              {formatPlayTimes(match.playTimes)}
            </p>

            {/* Ghi chú. */}
            {match.note ? (
              <p className="text-[13px] leading-5 text-foreground">{match.note}</p>
            ) : null}
          </div>

          {/* Nút cập nhật kết quả (owner/member). */}
          {canEdit || canDelete ? (
            <div className="flex justify-end gap-1.5 border-t border-line bg-surface-muted/35 px-4 py-2">
              {canDelete ? (
                <DeleteMatchButton
                  matchId={match.id}
                  afterDeleteHref={match.teamId ? `/teams/${match.teamId}` : "/matches"}
                />
              ) : null}
              {canEdit && (match.matchType === "NEED_PLAYERS" || match.matchType === "INTERNAL") ? (
                <EditNeededPlayersDialog
                  matchId={match.id}
                  currentValue={match.neededPlayers}
                />
              ) : null}
              {canEdit ? <UpdateMatchResultDialog match={match} members={resultMembers} /> : null}
            </div>
          ) : null}
        </Card>

        {/* Section diễn biến chính (completed + có thống kê ghi nhận). */}
        {isCompleted && keyEventRows.length > 0 ? (
          <Card className="gap-0 overflow-hidden border border-line/80 bg-surface p-0 shadow-sm">
            <div className="border-b border-line px-4 py-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-ink-muted">
                Diễn biến chính
              </h2>
            </div>
            <ul className="flex flex-col divide-y divide-line">
              {keyEventRows.map((row) => (
                <li
                  key={row.metric}
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-2.5"
                >
                  <p className="truncate text-right text-sm font-semibold text-ink">
                    {row.homeText ?? "—"}
                  </p>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-sm">
                    {row.icon}
                  </span>
                  <p className="truncate text-left text-sm font-semibold text-ink">
                    {row.awayText ?? "—"}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {/* Fallback completed nhưng chưa ghi thống kê. */}
        {isCompleted && keyEventRows.length === 0 ? (
          <Card className="gap-2 border border-line/80 bg-surface p-4 shadow-sm">
            <p className="text-sm font-semibold text-ink">Chưa có diễn biến chi tiết</p>
            <p className="text-xs text-ink-subtle">
              Cập nhật kết quả để hiển thị ghi bàn / kiến tạo / cứu thua theo mẫu.
            </p>
          </Card>
        ) : null}
      </TabsPanel>

      <TabsPanel value="mvp">
        {!mvpVote.hasSession ? (
          <Card className="gap-2 border border-line/80 bg-linear-to-b from-surface to-surface-muted/50 p-4">
            <p className="text-sm font-semibold text-ink">Chưa có phiên vote</p>
            {canCreateMvpSession ? (
              <div className="flex flex-col gap-2">
                <p className="text-xs text-ink-subtle">
                  Thành viên đội có thể khởi tạo phiên vote MVP.
                </p>
                <Button
                  type="button"
                  data-testid="match-mvp-create-button"
                  disabled={isCreatingMvp || mvpVote.isClosed}
                  onClick={handleCreateMvpSession}
                >
                  {isCreatingMvp ? "Đang khởi tạo..." : "Khởi tạo phiên vote MVP"}
                </Button>
              </div>
            ) : (
              <p className="text-xs text-ink-subtle">
                Chưa thể khởi tạo phiên vote MVP cho trận này.
              </p>
            )}
            {mvpActionMessage ? (
              <p className="text-sm text-ink-muted" role="status">{mvpActionMessage}</p>
            ) : null}
          </Card>
        ) : (
          <div className="flex flex-col gap-3">
            {canCreateMvpSession && !mvpVote.isClosed ? (
              <Card className="gap-2 p-4">
                <Button
                  type="button"
                  variant="outline"
                  data-testid="match-mvp-rotate-button"
                  disabled={isCreatingMvp}
                  onClick={handleCreateMvpSession}
                >
                  {isCreatingMvp ? "Đang đổi phiên..." : "Tạo phiên vote mới"}
                </Button>
                {mvpActionMessage ? (
                  <p className="text-sm text-ink-muted" role="status">{mvpActionMessage}</p>
                ) : null}
              </Card>
            ) : mvpActionMessage ? (
              <p className="text-sm text-ink-muted" role="status">{mvpActionMessage}</p>
            ) : null}
            <MvpVotePanel
              matchId={match.id}
              candidates={mvpVote.candidates}
              identityVoterCandidates={mvpVote.identityVoterCandidates}
              initialCandidateUserId={mvpVote.initialCandidateUserId}
              voteCounts={mvpVote.voteCounts}
              isClosed={mvpVote.isClosed}
              expiresAt={mvpVote.expiresAt ?? new Date().toISOString()}
              winnerUserId={mvpVote.winnerUserId}
              isOwner={mvpVote.isOwner}
              canVoteAsLoggedMember={mvpVote.canVoteAsLoggedMember}
              allowIdentityVoteWithoutLogin={mvpVote.allowIdentityVoteWithoutLogin}
              initialVoterUserId={mvpVote.initialVoterUserId}
              fieldType={match.fieldType}
              isInternalMatch={squad.isInternal}
              lineupCandidates={mvpLineupCandidates}
            />
          </div>
        )}
      </TabsPanel>

      <TabsPanel value="squad">
        {canSeedSquad ? (
          <Card className="gap-2 p-4">
            <p className="text-sm font-semibold text-ink">Đội hình cũ chưa được thiết lập</p>
            <p className="text-xs text-ink-subtle">
              Chủ đội có thể khởi tạo danh sách thành viên cho trận này.
            </p>
            <Button
              type="button"
              data-testid="match-squad-seed-button"
              disabled={isSeedingSquad}
              onClick={handleSeedSquad}
            >
              {isSeedingSquad ? "Đang thiết lập..." : "Thiết lập đội hình"}
            </Button>
            {squadActionMessage ? (
              <p className="text-sm text-ink-muted" role="status">{squadActionMessage}</p>
            ) : null}
          </Card>
        ) : null}
        <MatchSquadPanel
          matchId={match.id}
          isInternal={squad.isInternal}
          fieldType={match.fieldType}
          canManage={squad.canManage}
          members={squad.members}
          teamMembers={squad.teamMembers}
        />
      </TabsPanel>

      <TabsPanel value="stats">
        <ComingSoonPanel text="Thống kê chi tiết (sút/phạm lỗi) đang xây dựng." />
      </TabsPanel>
    </Tabs>
  );
}

function ComingSoonPanel({ text }: { text: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-line bg-surface px-4 py-10 text-center">
      <svg
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-ink-subtle"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      <p className="text-sm text-ink-muted">Sắp có</p>
      <p className="text-xs text-ink-subtle">{text}</p>
    </div>
  );
}

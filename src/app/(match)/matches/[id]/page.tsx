import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import {
  canEditMatch,
  getMatchById,
  listMatchSquadMembers,
} from "@/features/matches/queries";
import { listTeamMembers } from "@/features/teams/queries";
import { MatchDetailTabs } from "@/features/matches/components/match-detail-tabs";
import { PublicMatchDetailView } from "@/features/matches/components/public-match-detail-view";
import {
  getSessionResultSummary,
  getVoteSessionByMatchId,
  getUserVote,
} from "@/features/matches/mvp-vote";
import { fieldTypeLabels, skillTierLabels } from "@/features/matches/labels";
import { resolveMatchVenueLabel } from "@/features/matches/venue-label";
import { projectMemberName } from "@/features/matches/match-detail-projection";

const dayLabelFormatter = new Intl.DateTimeFormat("vi-VN", {
  weekday: "long",
  day: "numeric",
  month: "numeric",
  timeZone: "Asia/Ho_Chi_Minh",
});

export default async function MatchDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const { id } = await params;
  const rawSearchParams = await searchParams;
  const tabParam = Array.isArray(rawSearchParams.tab)
    ? rawSearchParams.tab[0]
    : rawSearchParams.tab;
  const initialTab =
    tabParam === "mvp" ||
    tabParam === "squad" ||
    tabParam === "stats" ||
    tabParam === "overview"
      ? tabParam
      : "overview";

  const viewer = await getCurrentUser();
  const match = await getMatchById(id);
  if (!match) notFound();

  const teamId = match.teamId;
  const [members, canEdit, voteSession] = await Promise.all([
    teamId ? listTeamMembers(teamId) : Promise.resolve([]),
    canEditMatch(match, viewer?.id),
    getVoteSessionByMatchId(id),
  ]);
  const viewerIsMember = viewer
    ? members.some((member) => member.userId === viewer.id)
    : false;
  const viewerIsOwner = viewer
    ? members.some(
        (member) => member.userId === viewer.id && member.role === "OWNER",
      )
    : false;
  const squadRows = teamId
    ? await listMatchSquadMembers(id, viewerIsMember)
    : [];

  const [userVote, voteSummary] = voteSession
    ? await Promise.all([
        viewerIsMember
          ? getUserVote(voteSession.id, viewer!.id)
          : Promise.resolve(null),
        getSessionResultSummary(voteSession.id),
      ])
    : [null, null];

  const isInternalMatch = match.matchType === "INTERNAL";
  const playingSquadRows = isInternalMatch
    ? squadRows.filter(
        (member) =>
          member.internalSide === "SIDE_A" ||
          member.internalSide === "SIDE_B",
      )
    : squadRows;
  const candidateRows = playingSquadRows.map((member) => ({
    userId: member.userId,
    name: member.name,
  }));
  const voteCounts = candidateRows.map((candidate) => ({
    candidateUserId: candidate.userId,
    count: voteSummary?.voteCounts.get(candidate.userId) ?? 0,
  }));
  const identityVoterCandidates = candidateRows.filter(
    (candidate) => !voteSummary?.voterUserIds.has(candidate.userId),
  );
  const playableUserIds = new Set(
    playingSquadRows.map((member) => member.userId),
  );
  const viewerIsSquadMember = viewer
    ? playableUserIds.has(viewer.id)
    : false;

  const safeMembers = members.map((member) => ({
    userId: member.userId,
    role: member.role,
    name: projectMemberName(
      member.user.name,
      member.user.phone,
      viewerIsMember,
    ),
    jerseyNumber: member.jerseyNumber,
    hometown: member.user.hometown,
    avatarUrl: member.user.avatarUrl,
  }));
  const resultMembers = safeMembers.filter((member) =>
    playableUserIds.has(member.userId),
  );

  const dayLabel =
    match.playTimes.length > 0
      ? dayLabelFormatter.format(
          [...match.playTimes].sort(
            (a, b) => a.getTime() - b.getTime(),
          )[0],
        )
      : "";
  const sortedPlayTimes = [...match.playTimes].sort(
    (a, b) => a.getTime() - b.getTime(),
  );
  const kickoff = sortedPlayTimes[0]
    ? new Intl.DateTimeFormat("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
        timeZone: "Asia/Ho_Chi_Minh",
      }).format(sortedPlayTimes[0])
    : "--:--";
  const homeTeam =
    match.sourceTeamName ??
    match.team?.name ??
    match.creator.name ??
    "Đội chủ nhà";
  const awayTeam =
    match.requests[0]?.requesterTeam?.name ??
    match.opponentName ??
    "Đội khách";
  const backHref = match.teamId ? `/teams/${match.teamId}` : "/matches";

  return (
    <PublicMatchDetailView
      matchId={match.id}
      homeTeam={homeTeam}
      awayTeam={awayTeam}
      kickoff={kickoff}
      matchType={match.matchType}
      neededPlayers={match.neededPlayers}
      dayLabel={dayLabel}
      fieldTypeLabel={fieldTypeLabels[match.fieldType]}
      district={resolveMatchVenueLabel(match, "Chưa rõ khu vực")}
      skillLabel={
        match.skillTiers[0]
          ? skillTierLabels[match.skillTiers[0]]
          : "Mọi trình độ"
      }
      phone={match.sourcePhone ?? ""}
      fbLink={match.sourcePostUrl ?? ""}
      backHref={backHref}
    >
      <MatchDetailTabs
        match={match}
        canEdit={canEdit}
        canDelete={Boolean(viewerIsOwner && teamId)}
        canSeedSquad={Boolean(
          viewerIsOwner &&
            teamId &&
            !match.tournamentId &&
            squadRows.length === 0,
        )}
        canCreateMvpSession={Boolean(viewerIsMember && teamId)}
        members={safeMembers}
        resultMembers={resultMembers}
        initialTab={initialTab}
        mvpVote={{
          hasSession: Boolean(voteSession),
          isOwner: viewerIsOwner,
          isClosed: voteSession?.closedAt != null,
          expiresAt: voteSession?.expiresAt.toISOString() ?? null,
          winnerUserId: voteSummary?.winnerUserId ?? null,
          candidates: candidateRows,
          identityVoterCandidates,
          voteCounts,
          initialCandidateUserId:
            userVote && playableUserIds.has(userVote.candidateUserId)
              ? userVote.candidateUserId
              : null,
          canVoteAsLoggedMember: Boolean(
            viewer &&
              viewerIsSquadMember &&
              voteSession &&
              voteSession.closedAt == null,
          ),
          allowIdentityVoteWithoutLogin: Boolean(
            identityVoterCandidates.length > 0 &&
              voteSession &&
              voteSession.closedAt == null &&
              (!viewer || !viewerIsSquadMember),
          ),
          initialVoterUserId: viewerIsSquadMember ? viewer!.id : null,
        }}
        squad={{
          isInternal: isInternalMatch,
          canManage: Boolean(viewerIsOwner && teamId),
          teamMembers: safeMembers,
          members: squadRows,
        }}
      />
    </PublicMatchDetailView>
  );
}

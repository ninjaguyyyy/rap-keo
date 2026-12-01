// Tab "Trận đấu" trên trang chi tiết đội. 2 section:
// - "Sắp tới": list trận sắp tới (status OPEN/MATCHED/CONFIRMED) + nút "Tạo trận"
//   (chỉ owner). Mỗi item = match row giống mock (2 đội + "VS", chưa tỷ số).
// - "Đã đá": list trận đã qua giờ đá (có thể chưa cập nhật tỷ số).
// Mỗi match row: 2 đội đối đầu giữa (avatar + tên) + tỷ số/VS ở giữa, metadata
// (sân, ngày, loại sân). Opponent/side names resolve ưu tiên: requests ACCEPTED >
// opponentName/sideA/sideB (trận team tự tạo) > "Đội khách".
"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { fieldTypeLabels, formatPlayTimes } from "@/features/matches/labels";
import {
  MapPinIcon,
  resolveSides,
} from "@/features/matches/components/card-shared";
import type { TeamMatchItem, TeamRecentMatch } from "../queries";
import { resolveMatchVenueLabel } from "@/features/matches/venue-label";
import { TeamAvatar } from "./team-avatar";
import { CreateTeamMatchDialog } from "./create-team-match-dialog";

export function TeamMatchesPanel({
  teamId,
  teamName,
  upcoming,
  past,
  canManage,
}: {
  teamId: string;
  teamName: string;
  upcoming: TeamMatchItem[];
  past: TeamRecentMatch[];
  canManage: boolean;
}) {
  const hasAny = upcoming.length > 0 || past.length > 0;

  if (!hasAny && !canManage) {
    return <EmptyState text="Chưa có trận nào" subtext="Các trận sẽ hiện ở đây khi đội tham gia kèo." />;
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Section Sắp tới. */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wide text-ink-muted">
            Sắp tới
          </h2>
          {canManage ? <CreateTeamMatchDialog teamId={teamId} /> : null}
        </div>
        {upcoming.length === 0 ? (
          <EmptyState text="Chưa có trận sắp tới" subtext={canManage ? "Bấm “Tạo trận” để lên lịch." : undefined} compact />
        ) : (
          <ul className="flex flex-col gap-3">
            {upcoming.map((m) => (
              <li key={m.id}>
                <MatchRow match={m} teamName={teamName} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Section Đã đá. */}
      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-ink-muted">
          Đã đá
        </h2>
        {past.length === 0 ? (
          <EmptyState text="Chưa có trận nào đã đá" compact />
        ) : (
          <ul className="flex flex-col gap-3">
            {past.map((m) => (
              <li key={m.id}>
                <MatchRow match={m} teamName={teamName} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

// Resolve tên 2 bên của 1 trận (cả upcoming + past dùng chung MatchRow).
// Logic factored ra card-shared.resolveSides (dùng chung với hero match detail).
// Trả về: home/away + isHomeTeam (true nếu home là đội thật — highlight + W/D/L).
function getSides(match: TeamMatchItem | TeamRecentMatch, teamName: string) {
  return resolveSides(match, teamName);
}

// Một trận: layout giống mock — 2 đội 2 bên, tỷ số ở giữa (nếu chưa đá: "VS").
function MatchRow({
  match,
  teamName,
}: {
  match: TeamMatchItem | TeamRecentMatch;
  teamName: string;
}) {
  const { home, away, isHomeTeam } = getSides(match, teamName);
  const homeScore = match.homeScore;
  const awayScore = match.awayScore;
  const hasScore = homeScore != null && awayScore != null;

  // Kết quả đội nhà (chỉ khi home là đội thật, không phải internal 2 bên).
  const result =
    hasScore && isHomeTeam
      ? homeScore! > awayScore!
        ? { label: "Thắng", className: "bg-accent-lime text-accent-lime-ink" }
        : homeScore! < awayScore!
          ? { label: "Thua", className: "bg-surface-muted text-ink-muted" }
          : { label: "Hòa", className: "bg-accent-yellow text-ink" }
      : null;

  const venue = resolveMatchVenueLabel(match);
  const isInternal = match.matchType === "INTERNAL";

  return (
    <Link
      href={`/matches/${match.id}`}
      aria-label={`Xem chi tiết trận ${home} - ${away}`}
      data-testid="team-match-link"
      className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Card className="gap-0 rounded-2xl py-0 transition-shadow hover:ring-1 hover:ring-brand/30">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 py-4 sm:px-4">
          <TeamSide name={home} align="home" highlight={isHomeTeam} />
          <ScoreOrVs home={homeScore} away={awayScore} hasScore={hasScore} />
          <TeamSide name={away} align="away" />
        </div>

        <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-2 gap-y-1 border-t border-line px-3 py-2.5 text-xs text-ink-subtle sm:px-4">
          <span className="flex min-w-0 max-w-full items-center gap-1.5">
            <MapPinIcon className="shrink-0" />
            <span className="truncate">{venue}</span>
          </span>
          <span aria-hidden="true" className="shrink-0 text-ink-subtle/60">·</span>
          <span className="shrink-0">{fieldTypeLabels[match.fieldType]}</span>
          <span aria-hidden="true" className="shrink-0 text-ink-subtle/60">·</span>
          <span className="shrink-0">{formatPlayTimes(match.playTimes)}</span>
        </div>

        {result || isInternal ? (
          <div className="flex items-center justify-between gap-2 px-4 pb-3">
            {isInternal ? (
              <Badge className="bg-brand-soft text-brand">Nội bộ</Badge>
            ) : (
              <span />
            )}
            {result ? (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-xs font-bold",
                  result.className,
                )}
              >
                {result.label}
              </span>
            ) : null}
          </div>
        ) : null}
      </Card>
    </Link>
  );
}

// Một bên trong hàng đối đầu: avatar chữ cái đầu + tên.
function TeamSide({
  name,
  align,
  highlight = false,
}: {
  name: string;
  align: "home" | "away";
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 items-center gap-2",
        align === "home"
          ? "flex-row-reverse justify-end text-right"
          : "",
      )}
    >
      <TeamAvatar name={name} size="sm" />
      <span
        className={cn(
          "truncate text-sm font-bold text-ink",
          highlight && "text-brand",
        )}
      >
        {name}
      </span>
    </div>
  );
}

// Tỷ số giữa 2 đội: lớn + đậm; chưa đá -> "VS" mờ.
function ScoreOrVs({
  home,
  away,
  hasScore,
}: {
  home: number | null;
  away: number | null;
  hasScore: boolean;
}) {
  if (!hasScore) {
    return (
      <span className="shrink-0 px-2 text-xs font-bold uppercase tracking-wide text-ink-subtle">
        VS
      </span>
    );
  }
  return (
    <span className="shrink-0 px-2 font-mono text-2xl font-extrabold tabular-nums text-ink">
      {home}
      <span className="mx-1 text-ink-subtle">-</span>
      {away}
    </span>
  );
}

function EmptyState({
  text,
  subtext,
  compact = false,
}: {
  text: string;
  subtext?: string;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-2 rounded-xl border border-dashed border-line bg-surface text-center",
        compact ? "px-4 py-6" : "px-4 py-10",
      )}
    >
      <svg
        width={compact ? 28 : 40}
        height={compact ? 28 : 40}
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
      <p className="text-sm text-ink-muted">{text}</p>
      {subtext ? <p className="text-xs text-ink-subtle">{subtext}</p> : null}
    </div>
  );
}

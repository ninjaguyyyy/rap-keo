"use client";

import Image from "next/image";
import { Card } from "@/components/ui/card";
import { teamSkillTierLabels } from "../labels";
import {
  resolveTeamPrimaryColorHex,
  type TeamPrimaryColor,
} from "../colors";
import type { SkillTier } from "@/generated/prisma/enums";
import { TeamAvatar } from "./team-avatar";

export function TeamPreviewCard({
  name,
  skillTier,
  primaryColor,
  homeArea,
}: Readonly<{
  name: string;
  skillTier: SkillTier;
  primaryColor: TeamPrimaryColor;
  homeArea: string;
}>) {
  const displayName = name.trim() || "Tên đội của bạn";

  return (
    <Card
      className="relative gap-0 overflow-hidden rounded-[1.8rem] border-0 p-0 shadow-[0_16px_28px_-22px_rgba(42,6,52,0.65)]"
      data-testid="team-preview-card"
      aria-label="Xem trước thẻ đội"
    >
      <div className="absolute inset-0" aria-hidden="true">
        <div
          className="h-full w-full bg-[url('/scoreboard-header-light.svg')] bg-cover bg-center"
          data-testid="team-preview-background"
          style={{ backgroundColor: resolveTeamPrimaryColorHex(primaryColor) }}
        />
      </div>
      <div className="absolute inset-0 bg-black/12" aria-hidden="true" />
      <div className="relative flex min-h-48 flex-col p-4 text-white">
        <TeamAvatar
          name={name}
          size="lg"
          className="h-20 w-20 rounded-full! border border-white/35 bg-white/10 p-2 shadow-sm"
        />
        <p className="mt-3 truncate font-heading text-[24px] leading-[1.05] font-black tracking-[-0.02em] text-white drop-shadow-[0_2px_10px_rgba(24,0,30,0.35)]">
          {displayName}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm leading-6 text-white/92">
          <span className="inline-flex items-center gap-1.5">
            <Image
              src="/stadium.svg"
              alt=""
              width={22}
              height={22}
              className="invert"
            />
            {homeArea.trim() || "Chưa cập nhật khu vực"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Image
              src="/soccer-ball-variant.png"
              alt=""
              width={18}
              height={18}
              className="brightness-0 invert"
            />
            {teamSkillTierLabels[skillTier]}
          </span>
        </div>
      </div>
    </Card>
  );
}

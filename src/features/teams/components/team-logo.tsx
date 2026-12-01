import { TeamAvatar } from "./team-avatar";

const DEFAULT_TEAM_LOGO = "/logo-with-background.png";

export function TeamLogo({
  name,
  imageUrl,
  size = "sm",
  className,
}: {
  name: string;
  imageUrl?: string | null;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <TeamAvatar
      name={name}
      imageUrl={imageUrl?.trim() || DEFAULT_TEAM_LOGO}
      size={size}
      className={className}
    />
  );
}

import type { ReactNode } from "react";

export default async function MatchLayout({
  children,
}: {
  children: ReactNode;
  params: Promise<{ id: string }>;
}) {
  return <>{children}</>;
}

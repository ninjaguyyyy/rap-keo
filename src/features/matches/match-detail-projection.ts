export type SafeMemberIdentity = {
  userId: string;
  name: string;
};

export function projectMemberName(
  name: string | null | undefined,
  phone: string | null | undefined,
  canRevealPhone: boolean,
): string {
  if (name?.trim()) return name.trim();
  if (canRevealPhone && phone?.trim()) return phone.trim();
  return "Thành viên";
}

export function projectMemberIdentity(
  member: {
    userId: string;
    name: string | null | undefined;
    phone: string | null | undefined;
  },
  canRevealPhone: boolean,
): SafeMemberIdentity {
  return {
    userId: member.userId,
    name: projectMemberName(member.name, member.phone, canRevealPhone),
  };
}

export function projectPlayerStatName(
  displayName: string | null | undefined,
  userName: string | null | undefined,
  canRevealPhone: boolean,
): string {
  if (userName?.trim()) return userName.trim();
  if (canRevealPhone && displayName?.trim() && !/^\d[\d\s().-]{7,}$/.test(displayName)) {
    return displayName.trim();
  }
  return "Thành viên";
}

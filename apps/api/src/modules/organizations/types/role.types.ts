import type { OrganizationRole, TeamPermission } from "@runelay/shared";

export interface MemberAccessRow {
  role: OrganizationRole;
  permissions: string | null;
}

export interface MemberAccess {
  role: OrganizationRole | null;
  permissions: TeamPermission[];
}

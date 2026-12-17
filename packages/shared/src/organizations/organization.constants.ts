export const TEAM_PERMISSIONS = [
  "organization.settings",
  "connections.create",
  "connections.edit",
  "connections.delete",
  "connections.share",
  "connections.context",
  "memories.write",
  "memories.delete",
  "memories.pin",
  "folders.manage",
  "skills.write",
  "skills.delete",
  "apiKeys.manage",
  "policies.manage",
  "approvals.decide",
  "policies.agent",
  "approvals.agent",
] as const;

export type TeamPermission = (typeof TEAM_PERMISSIONS)[number];

export const AGENT_GOVERNANCE_PERMISSIONS: readonly TeamPermission[] = ["policies.agent", "approvals.agent"];

export const BUILT_IN_ROLES = ["owner", "admin", "member"] as const;

export type BuiltInRole = (typeof BUILT_IN_ROLES)[number];

export const BUILT_IN_ROLE_PERMISSIONS: Record<BuiltInRole, readonly TeamPermission[]> = {
  owner: TEAM_PERMISSIONS,
  admin: TEAM_PERMISSIONS.filter((permission) => !AGENT_GOVERNANCE_PERMISSIONS.includes(permission)),
  member: [
    "connections.create",
    "connections.edit",
    "connections.context",
    "memories.write",
    "folders.manage",
    "skills.write",
  ],
};

export const DEFAULT_ROLE: BuiltInRole = "member";

export const isBuiltInRole = (id: string): id is BuiltInRole => (BUILT_IN_ROLES as readonly string[]).includes(id);

import type { TeamPermission } from "@runelay/shared";
import { db } from "@/db/connection";
import { call, signUp, type TestAccount } from "./helpers";

export const joinTeam = async (owner: TestAccount, name: string, role = "member"): Promise<TestAccount> => {
  const guest = await signUp(name);
  db.query("INSERT INTO member (id, organizationId, userId, role, createdAt) VALUES (?, ?, ?, ?, ?)").run(
    crypto.randomUUID(),
    owner.organizationId,
    guest.userId,
    role,
    new Date().toISOString(),
  );
  const switched = await call("/v1/organizations/active", {
    method: "POST",
    cookie: guest.cookie,
    json: { organizationId: owner.organizationId },
  });
  if (!switched.ok) throw new Error(`switch failed: ${switched.status} ${await switched.text()}`);
  return { ...guest, organizationId: owner.organizationId };
};

export const createRole = async (account: TestAccount, name: string, permissions: TeamPermission[]) => {
  const id = crypto.randomUUID();
  db.query(
    "INSERT INTO organization_roles (organization_id, id, name, permissions) VALUES (?, ?, ?, ?)",
  ).run(account.organizationId, id, name, JSON.stringify(permissions));
  return { data: { id, name, permissions } };
};

export const memberIdOf = async (owner: TestAccount, account: TestAccount) =>
  db
    .query<{ id: string }, [string, string]>("SELECT id FROM member WHERE organizationId = ? AND userId = ?")
    .get(owner.organizationId, account.userId)?.id ?? "";

export const changeRole = async (owner: TestAccount, memberId: string, role: string) =>
  db.query("UPDATE member SET role = ? WHERE organizationId = ? AND id = ?").run(role, owner.organizationId, memberId);

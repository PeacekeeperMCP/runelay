import { attemptSync, ok, type Result } from "@runelay/shared";
import { db } from "@/db/connection";
import type { MemberAccessRow } from "@/modules/organizations/types/role.types";

export const findMemberAccessRow = (organizationId: string, userId: string): Result<MemberAccessRow | null> => {
  const row = attemptSync(
    () =>
      db
        .query<MemberAccessRow, [string, string]>(
          `SELECT m.role, r.permissions FROM member m
           LEFT JOIN organization_roles r ON r.organization_id = m.organizationId AND r.id = m.role
           WHERE m.organizationId = ? AND m.userId = ?`,
        )
        .get(organizationId, userId),
    "STORAGE_FAILED",
  );
  return row.error ? row : ok(row.data);
};

import type { z } from "zod";
import type { AuthUser } from "../auth/auth.types";
import type { BuiltInRole, TeamPermission } from "./organization.constants";
import type {
  createOrganizationSchema,
  setActiveOrganizationSchema,
  updateOrganizationSchema,
} from "./organization.schema";

export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type SetActiveOrganizationInput = z.infer<typeof setActiveOrganizationSchema>;

export type OrganizationRole = BuiltInRole | (string & {});

export interface OrganizationView {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  role: OrganizationRole;
}

export interface ActiveOrganizationView extends OrganizationView {
  permissions: TeamPermission[];
}

export interface MeView {
  user: AuthUser;
  organization: ActiveOrganizationView;
  organizations: OrganizationView[];
}

"use client";

import { useSession } from "next-auth/react";

type Permission =
  | "tenants.manage"
  | "tenant.settings"
  | "tenant.billing"
  | "team.manage"
  | "jobs.create"
  | "jobs.edit"
  | "jobs.delete"
  | "candidates.view"
  | "candidates.create"
  | "candidates.edit"
  | "candidates.decide"
  | "interviews.manage"
  | "references.manage"
  | "analytics.view"
  | "analytics.interviewers"
  | "admin.access";

const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  SUPER_ADMIN: [
    "tenants.manage", "tenant.settings", "tenant.billing", "team.manage",
    "jobs.create", "jobs.edit", "jobs.delete", "candidates.view",
    "candidates.create", "candidates.edit", "candidates.decide",
    "interviews.manage", "references.manage", "analytics.view",
    "analytics.interviewers", "admin.access",
  ],
  ORG_OWNER: [
    "tenant.settings", "tenant.billing", "team.manage",
    "jobs.create", "jobs.edit", "jobs.delete", "candidates.view",
    "candidates.create", "candidates.edit", "candidates.decide",
    "interviews.manage", "references.manage", "analytics.view",
    "analytics.interviewers",
  ],
  DEPARTMENT_MANAGER: [
    "jobs.create", "jobs.edit", "candidates.view", "candidates.create",
    "candidates.edit", "candidates.decide", "interviews.manage",
    "references.manage", "analytics.view", "analytics.interviewers",
  ],
  RECRUITER: [
    "candidates.view", "candidates.create", "candidates.edit",
    "interviews.manage", "references.manage",
  ],
};

export function usePermissions() {
  const { data: session } = useSession();
  const role = session?.user?.role ?? "RECRUITER";
  const permissions = ROLE_PERMISSIONS[role] ?? [];

  return {
    can: (permission: Permission) => permissions.includes(permission),
    role,
    permissions,
  };
}

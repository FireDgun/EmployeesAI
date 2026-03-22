import "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string;
      image?: string;
      role: "SUPER_ADMIN" | "ORG_OWNER" | "DEPARTMENT_MANAGER" | "RECRUITER";
      tenantId: string;
    };
  }

  interface User {
    id: string;
    role: string;
    tenantId: string;
  }

  interface JWT {
    id: string;
    role: string;
    tenantId: string;
  }
}

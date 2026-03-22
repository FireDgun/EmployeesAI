import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import connectDB from "@/lib/db";

interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  tenantId: string;
}

export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  if (!session?.user) return null;

  const user = session.user as unknown as Record<string, unknown>;
  if (!user.id || !user.tenantId) return null;

  return {
    id: user.id as string,
    email: user.email as string,
    role: user.role as string,
    tenantId: user.tenantId as string,
  };
}

export async function withAuth(
  handler: (user: AuthenticatedUser, req: Request) => Promise<NextResponse>,
  req: Request
): Promise<NextResponse> {
  try {
    await connectDB();
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return await handler(user, req);
  } catch (error) {
    console.error("API error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    const status =
      (error as { status?: number }).status || 500;
    return NextResponse.json({ error: message }, { status });
  }
}

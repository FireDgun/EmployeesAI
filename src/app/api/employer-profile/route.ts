import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { EmployerProfile } from "@/models/EmployerProfile";

export async function GET(req: Request) {
  return withAuth(async (user) => {
    const profile = await EmployerProfile.findOne({
      tenantId: user.tenantId,
    });
    return NextResponse.json({ profile });
  }, req);
}

export async function PUT(req: Request) {
  return withAuth(async (user) => {
    const data = await req.json();

    const profile = await EmployerProfile.findOneAndUpdate(
      { tenantId: user.tenantId },
      { ...data, tenantId: user.tenantId },
      { upsert: true, new: true }
    );

    return NextResponse.json({ profile });
  }, req);
}

import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { Job } from "@/models/Job";

export async function GET(req: Request) {
  return withAuth(async (user) => {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = { tenantId: user.tenantId };
    if (status) filter.status = status;

    const jobs = await Job.find(filter).sort({ createdAt: -1 });
    return NextResponse.json({ jobs });
  }, req);
}

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const data = await req.json();

    const job = await Job.create({
      ...data,
      tenantId: user.tenantId,
      createdById: user.id,
      status: "DRAFT",
    });

    return NextResponse.json({ job }, { status: 201 });
  }, req);
}

import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { Job } from "@/models/Job";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  return withAuth(async (user) => {
    const { jobId } = await params;
    const job = await Job.findOne({ _id: jobId, tenantId: user.tenantId });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ job });
  }, req);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  return withAuth(async (user) => {
    const { jobId } = await params;
    const data = await req.json();

    const job = await Job.findOneAndUpdate(
      { _id: jobId, tenantId: user.tenantId },
      data,
      { new: true }
    );
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ job });
  }, req);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ jobId: string }> }
) {
  return withAuth(async (user) => {
    const { jobId } = await params;
    const job = await Job.findOneAndDelete({
      _id: jobId,
      tenantId: user.tenantId,
    });
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  }, req);
}

import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { Candidate } from "@/models/Candidate";

export async function GET(req: Request) {
  return withAuth(async (user) => {
    const { searchParams } = new URL(req.url);
    const jobId = searchParams.get("jobId");
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = { tenantId: user.tenantId };
    if (jobId) filter.jobId = jobId;
    if (status) filter.status = status;

    const candidates = await Candidate.find(filter)
      .select("-resumeText -interviewQuestions -interviewAnalysis -resumeAnalysis -referenceAnalysis -crossReferenceAnalysis -onboardingPlan")
      .sort({ createdAt: -1 });

    return NextResponse.json({ candidates });
  }, req);
}

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const data = await req.json();

    if (!data.jobId) {
      return NextResponse.json(
        { error: "jobId is required" },
        { status: 400 }
      );
    }

    const candidate = await Candidate.create({
      ...data,
      tenantId: user.tenantId,
      status: "NEW",
    });

    return NextResponse.json({ candidate }, { status: 201 });
  }, req);
}

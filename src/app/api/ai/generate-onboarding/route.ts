import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getOnboardingSystemPrompt,
  buildOnboardingUserMessage,
} from "@/lib/ai/prompts/onboarding";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { onboardingPlanSchema } from "@/lib/ai/schemas/onboarding-plan";
import { Candidate } from "@/models/Candidate";
import { Job } from "@/models/Job";
import { EmployerProfile } from "@/models/EmployerProfile";

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const { candidateId } = await req.json();

    const candidate = await Candidate.findOne({
      _id: candidateId,
      tenantId: user.tenantId,
    });
    if (!candidate) {
      return NextResponse.json(
        { error: "Candidate not found" },
        { status: 404 }
      );
    }

    const job = await Job.findById(candidate.jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const employerProfile = await EmployerProfile.findOne({
      tenantId: user.tenantId,
      isComplete: true,
    });
    const dnaContext = employerProfile
      ? getEmployerDNAContext(employerProfile)
      : "";

    // Gather strengths and weaknesses from all analyses
    const strengths = [
      ...(candidate.resumeAnalysis?.strengths || []),
      ...(candidate.interviewAnalysis?.strengths?.map(
        (s: { area: string }) => s.area
      ) || []),
      ...(candidate.crossReferenceAnalysis?.confirmedStrengths?.map(
        (s: { trait: string }) => s.trait
      ) || []),
    ];

    const weaknesses = [
      ...(candidate.resumeAnalysis?.weaknesses?.map((w: string) => ({
        area: w,
        source: "קורות חיים",
      })) || []),
      ...(candidate.interviewAnalysis?.weaknesses?.map(
        (w: { area: string }) => ({
          area: w.area,
          source: "ראיון",
        })
      ) || []),
    ];

    const risks = (candidate.interviewAnalysis?.risks || []).map(
      (r: { risk: string }) => r.risk
    );

    const crossReferenceFindings =
      candidate.crossReferenceAnalysis?.summary || "";

    const result = await analyzeWithAI({
      systemPrompt: getOnboardingSystemPrompt(dnaContext),
      userMessage: buildOnboardingUserMessage(
        `${candidate.firstName} ${candidate.lastName}`,
        job.title,
        strengths,
        weaknesses,
        risks,
        crossReferenceFindings
      ),
      schema: onboardingPlanSchema,
      model: "gemini-2.5-pro",
      maxTokens: 6144,
      tenantId: user.tenantId,
    });

    candidate.onboardingPlan = result;
    await candidate.save();

    return NextResponse.json({ onboardingPlan: result });
  }, req);
}

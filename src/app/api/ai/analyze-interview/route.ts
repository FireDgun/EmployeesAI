import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getInterviewAnalysisSystemPrompt,
  buildInterviewAnalysisUserMessage,
} from "@/lib/ai/prompts/interview-analysis";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { interviewAnalysisSchema } from "@/lib/ai/schemas/interview-analysis";
import { Candidate } from "@/models/Candidate";
import { Interview } from "@/models/Interview";
import { Job } from "@/models/Job";
import { EmployerProfile } from "@/models/EmployerProfile";

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const { candidateId, interviewId } = await req.json();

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

    const interview = await Interview.findOne({
      _id: interviewId,
      candidateId,
    });
    if (!interview) {
      return NextResponse.json(
        { error: "Interview not found" },
        { status: 404 }
      );
    }

    const interviewContent =
      interview.transcription || interview.notes || interview.summary || "";
    if (!interviewContent) {
      return NextResponse.json(
        { error: "Interview has no content to analyze" },
        { status: 400 }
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

    const result = await analyzeWithAI({
      systemPrompt: getInterviewAnalysisSystemPrompt(dnaContext),
      userMessage: buildInterviewAnalysisUserMessage(
        interviewContent,
        candidate.resumeAnalysis || {},
        job.title,
        job.criteria
      ),
      schema: interviewAnalysisSchema,
      model: "gemini-2.5-pro",
      maxTokens: 6144,
      tenantId: user.tenantId,
    });

    // Update candidate
    candidate.interviewAnalysis = result;
    candidate.status = "INTERVIEW_ANALYZED";
    await candidate.save();

    // Update interview with metrics and status
    interview.interviewerMetrics = result.interviewerMetrics;
    interview.aiAnalysis = result;
    interview.analyzedAt = new Date();
    interview.status = "ANALYZED";
    await interview.save();

    return NextResponse.json({ analysis: result });
  }, req);
}

import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getResumeAnalysisSystemPrompt,
  buildResumeAnalysisUserMessage,
} from "@/lib/ai/prompts/resume-analysis";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { resumeAnalysisSchema } from "@/lib/ai/schemas/resume-analysis";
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
    if (!candidate || !candidate.resumeText) {
      return NextResponse.json(
        { error: "Candidate not found or resume not uploaded" },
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

    const result = await analyzeWithAI({
      systemPrompt: getResumeAnalysisSystemPrompt(dnaContext),
      userMessage: buildResumeAnalysisUserMessage(
        candidate.resumeText,
        job.title,
        job.criteria
      ),
      schema: resumeAnalysisSchema,
      model: "gemini-2.5-pro",
      maxTokens: 4096,
      tenantId: user.tenantId,
    });

    // Update candidate with analysis
    candidate.resumeAnalysis = result;
    candidate.status = "RESUME_ANALYZED";
    candidate.resumeParsedAt = new Date();
    await candidate.save();

    return NextResponse.json({ analysis: result });
  }, req);
}

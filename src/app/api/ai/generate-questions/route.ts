import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getQuestionGenerationSystemPrompt,
  buildQuestionGenerationUserMessage,
} from "@/lib/ai/prompts/question-generation";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { interviewQuestionsSchema } from "@/lib/ai/schemas/interview-questions";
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
    if (!candidate?.resumeAnalysis) {
      return NextResponse.json(
        { error: "Resume must be analyzed first" },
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
      systemPrompt: getQuestionGenerationSystemPrompt(dnaContext),
      userMessage: buildQuestionGenerationUserMessage(
        candidate.resumeAnalysis,
        job.title,
        job.criteria
      ),
      schema: interviewQuestionsSchema,
      model: "gemini-2.5-pro",
      maxTokens: 4096,
      tenantId: user.tenantId,
    });

    candidate.interviewQuestions = result.questions;
    candidate.status = "QUESTIONS_GENERATED";
    await candidate.save();

    return NextResponse.json({ questions: result.questions });
  }, req);
}

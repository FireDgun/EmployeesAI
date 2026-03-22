import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getReferenceQuestionGenerationSystemPrompt,
  buildReferenceQuestionUserMessage,
} from "@/lib/ai/prompts/reference-question-generation";
import { referenceQuestionsSchema } from "@/lib/ai/schemas/reference-questions";
import { Candidate } from "@/models/Candidate";
import { Reference } from "@/models/Reference";

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const { candidateId, referenceId } = await req.json();

    const candidate = await Candidate.findOne({
      _id: candidateId,
      tenantId: user.tenantId,
    });
    if (!candidate?.interviewAnalysis) {
      return NextResponse.json(
        { error: "Interview must be analyzed first" },
        { status: 400 }
      );
    }

    const reference = await Reference.findOne({
      _id: referenceId,
      candidateId,
    });
    if (!reference) {
      return NextResponse.json(
        { error: "Reference not found" },
        { status: 404 }
      );
    }

    const interviewConcerns =
      candidate.interviewAnalysis.concernsForReferences || [];
    const resumeGaps = candidate.resumeAnalysis?.identifiedGaps || [];

    const result = await analyzeWithAI({
      systemPrompt: getReferenceQuestionGenerationSystemPrompt(),
      userMessage: buildReferenceQuestionUserMessage(
        `${candidate.firstName} ${candidate.lastName}`,
        interviewConcerns,
        resumeGaps,
        reference.name,
        reference.relationship
      ),
      schema: referenceQuestionsSchema,
      model: "gemini-2.0-flash",
      maxTokens: 2048,
      tenantId: user.tenantId,
    });

    candidate.referenceQuestions = result.questions;
    await candidate.save();

    return NextResponse.json({ questions: result.questions });
  }, req);
}

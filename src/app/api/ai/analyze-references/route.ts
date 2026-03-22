import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getReferenceAnalysisSystemPrompt,
  buildReferenceAnalysisUserMessage,
} from "@/lib/ai/prompts/reference-analysis";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { referenceAnalysisSchema } from "@/lib/ai/schemas/reference-analysis";
import { Candidate } from "@/models/Candidate";
import { Reference } from "@/models/Reference";
import { EmployerProfile } from "@/models/EmployerProfile";

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const { candidateId, referenceId, callIndex } = await req.json();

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

    const call = reference.calls?.[callIndex ?? 0];
    if (!call) {
      return NextResponse.json(
        { error: "Reference call not found" },
        { status: 404 }
      );
    }

    const referenceContent = call.transcription || call.summary || "";
    if (!referenceContent) {
      return NextResponse.json(
        { error: "Reference call has no content to analyze" },
        { status: 400 }
      );
    }

    const employerProfile = await EmployerProfile.findOne({
      tenantId: user.tenantId,
      isComplete: true,
    });
    const dnaContext = employerProfile
      ? getEmployerDNAContext(employerProfile)
      : "";

    // Build candidate claims summary from resume + interview
    const candidateClaims = JSON.stringify({
      resumeSummary: candidate.resumeAnalysis?.summary,
      skills: candidate.resumeAnalysis?.skills,
      strengths: candidate.resumeAnalysis?.strengths,
      interviewSummary: candidate.interviewAnalysis?.summary,
    });

    const result = await analyzeWithAI({
      systemPrompt: getReferenceAnalysisSystemPrompt(dnaContext),
      userMessage: buildReferenceAnalysisUserMessage(
        referenceContent,
        candidateClaims,
        reference.name,
        reference.position || "",
        reference.relationship
      ),
      schema: referenceAnalysisSchema,
      model: "gemini-2.5-pro",
      maxTokens: 4096,
      tenantId: user.tenantId,
    });

    // Update the call with AI analysis
    if (reference.calls && reference.calls[callIndex ?? 0]) {
      reference.calls[callIndex ?? 0].aiAnalysis = result;
      reference.markModified("calls");
      await reference.save();
    }

    return NextResponse.json({ analysis: result });
  }, req);
}

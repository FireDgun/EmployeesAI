import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getScoringSystemPrompt,
  buildScoringUserMessage,
} from "@/lib/ai/prompts/scoring";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { candidateScoreSchema } from "@/lib/ai/schemas/candidate-score";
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

    const dealBreakers = employerProfile?.dealBreakers || [];

    const result = await analyzeWithAI({
      systemPrompt: getScoringSystemPrompt(dnaContext),
      userMessage: buildScoringUserMessage(
        candidate.resumeAnalysis || {},
        candidate.interviewAnalysis || {},
        candidate.referenceAnalysis || {},
        candidate.crossReferenceAnalysis || {},
        job.criteria,
        dealBreakers
      ),
      schema: candidateScoreSchema,
      model: "gemini-2.5-pro",
      maxTokens: 4096,
      tenantId: user.tenantId,
    });

    // Update candidate with scores
    candidate.scores = result.scores;
    candidate.overallScore = result.overallScore;
    candidate.matchPercentage = result.matchPercentage;
    candidate.recommendation = result.recommendation;
    candidate.culturalMismatchAlerts = result.culturalMismatchAlerts;
    candidate.status = "FULLY_ANALYZED";

    // Add cultural mismatch flags
    for (const alert of result.culturalMismatchAlerts || []) {
      candidate.flags = candidate.flags || [];
      candidate.flags.push({
        type: "RED_FLAG",
        source: "DNA_MISMATCH",
        title: `חוסר התאמה תרבותית: ${alert.trait}`,
        description: alert.alertMessage,
        severity: alert.gap > 0.5 ? "critical" : "high",
        createdAt: new Date(),
      });
    }

    await candidate.save();

    return NextResponse.json({
      scores: result.scores,
      overallScore: result.overallScore,
      matchPercentage: result.matchPercentage,
      recommendation: result.recommendation,
      culturalMismatchAlerts: result.culturalMismatchAlerts,
      summary: result.summary,
    });
  }, req);
}

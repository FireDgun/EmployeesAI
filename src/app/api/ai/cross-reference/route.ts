import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getCrossReferenceSystemPrompt,
  buildCrossReferenceUserMessage,
} from "@/lib/ai/prompts/cross-reference";
import { getEmployerDNAContext } from "@/lib/ai/prompts/employer-dna";
import { crossReferenceSchema } from "@/lib/ai/schemas/cross-reference";
import { Candidate } from "@/models/Candidate";
import { Interview } from "@/models/Interview";
import { Reference } from "@/models/Reference";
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

    if (!candidate.resumeAnalysis || !candidate.interviewAnalysis) {
      return NextResponse.json(
        { error: "Resume and interview must be analyzed first" },
        { status: 400 }
      );
    }

    // Get interview content
    const interview = await Interview.findOne({
      candidateId,
      status: "ANALYZED",
    }).sort({ conductedAt: -1 });

    const interviewContent =
      interview?.transcription || interview?.notes || interview?.summary || "";

    // Get all references with their calls
    const references = await Reference.find({ candidateId });
    const referencesData = references.map((ref) => {
      const latestCall = ref.calls?.[ref.calls.length - 1];
      return {
        name: ref.name,
        relationship: ref.relationship,
        content: latestCall?.transcription || latestCall?.summary || "",
        analysis: latestCall?.aiAnalysis || {},
      };
    });

    if (referencesData.length === 0) {
      return NextResponse.json(
        { error: "At least one reference is required for cross-referencing" },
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

    const result = await analyzeWithAI({
      systemPrompt: getCrossReferenceSystemPrompt(dnaContext),
      userMessage: buildCrossReferenceUserMessage(
        candidate.resumeText || "",
        candidate.resumeAnalysis,
        interviewContent,
        candidate.interviewAnalysis,
        referencesData
      ),
      schema: crossReferenceSchema,
      model: "gemini-2.5-pro",
      maxTokens: 8192,
      tenantId: user.tenantId,
    });

    // Update candidate with cross-reference analysis and flags
    candidate.crossReferenceAnalysis = result;

    // Add flags from cross-reference findings
    const newFlags = [];
    for (const disc of result.factualDiscrepancies || []) {
      newFlags.push({
        type: disc.severity === "critical" ? "RED_FLAG" : "WARNING",
        source: "CROSS_REFERENCE",
        title: `סתירה עובדתית: ${disc.field}`,
        description: `${disc.candidateClaim} vs ${disc.referenceEvidence}`,
        severity: disc.severity,
        createdAt: new Date(),
      });
    }
    for (const cont of result.behavioralContradictions || []) {
      newFlags.push({
        type: cont.severity === "critical" || cont.severity === "high" ? "RED_FLAG" : "WARNING",
        source: "CROSS_REFERENCE",
        title: `סתירה התנהגותית: ${cont.candidateTrait}`,
        description: cont.referenceObservation,
        severity: cont.severity,
        relatedCriterion: cont.impactOnCriteria,
        createdAt: new Date(),
      });
    }

    candidate.flags = [...(candidate.flags || []), ...newFlags];
    await candidate.save();

    return NextResponse.json({ analysis: result });
  }, req);
}

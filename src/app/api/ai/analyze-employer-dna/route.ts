import { NextResponse } from "next/server";
import { withAuth } from "@/lib/api-auth";
import { analyzeWithAI } from "@/lib/ai/client";
import {
  getEmployerDNASystemPrompt,
  buildEmployerDNAUserMessage,
} from "@/lib/ai/prompts/employer-dna";
import { employerDNASchema } from "@/lib/ai/schemas/employer-profile";
import { EmployerProfile } from "@/models/EmployerProfile";

export async function POST(req: Request) {
  return withAuth(async (user) => {
    const { responses } = await req.json();

    if (!responses || typeof responses !== "object") {
      return NextResponse.json(
        { error: "Questionnaire responses required" },
        { status: 400 }
      );
    }

    const result = await analyzeWithAI({
      systemPrompt: getEmployerDNASystemPrompt(),
      userMessage: buildEmployerDNAUserMessage(responses),
      schema: employerDNASchema,
      model: "gemini-2.5-pro",
      maxTokens: 4096,
      tenantId: user.tenantId,
    });

    // Upsert employer profile
    const profile = await EmployerProfile.findOneAndUpdate(
      { tenantId: user.tenantId },
      {
        tenantId: user.tenantId,
        responses,
        managementStyle: result.managementStyle,
        communicationStyle: result.communicationStyle,
        culturePriorities: result.culturePriorities,
        idealEmployeeTraits: result.idealEmployeeTraits,
        redFlagTraits: result.redFlagTraits,
        workPatterns: result.workPatterns,
        valuesProfile: result.valuesProfile,
        dealBreakers: result.dealBreakers,
        summary: result.summary,
        aiAnalysisVersion: "1.0",
        analyzedAt: new Date(),
        isComplete: true,
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ profile });
  }, req);
}

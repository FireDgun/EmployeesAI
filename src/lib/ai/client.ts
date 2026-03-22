import { GoogleGenerativeAI, type GenerationConfig } from "@google/generative-ai";
import { z } from "zod/v4";
import { checkQuota, recordUsage } from "./quota";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

type ModelName = "gemini-2.5-pro" | "gemini-2.0-flash";

interface AnalyzeOptions<T extends z.ZodType> {
  systemPrompt: string;
  userMessage: string;
  schema: T;
  model?: ModelName;
  maxTokens?: number;
  tenantId: string;
}

export async function analyzeWithAI<T extends z.ZodType>({
  systemPrompt,
  userMessage,
  schema,
  model = "gemini-2.0-flash",
  maxTokens = 4096,
  tenantId,
}: AnalyzeOptions<T>): Promise<z.infer<T>> {
  // Check quota before making the call
  await checkQuota(tenantId, maxTokens);

  const genModel = genAI.getGenerativeModel({
    model,
    systemInstruction: systemPrompt,
  });

  const generationConfig: GenerationConfig = {
    maxOutputTokens: maxTokens,
    temperature: 0.3,
    responseMimeType: "application/json",
  };

  const result = await genModel.generateContent({
    contents: [{ role: "user", parts: [{ text: userMessage }] }],
    generationConfig,
  });

  const response = result.response;
  const text = response.text();
  const tokensUsed =
    (response.usageMetadata?.promptTokenCount ?? 0) +
    (response.usageMetadata?.candidatesTokenCount ?? 0);

  // Record actual usage
  await recordUsage(tenantId, tokensUsed, model);

  // Parse and validate JSON response
  const parsed = JSON.parse(text);
  return schema.parse(parsed);
}

export async function generateText({
  systemPrompt,
  userMessage,
  model = "gemini-2.0-flash",
  maxTokens = 2048,
  tenantId,
}: {
  systemPrompt: string;
  userMessage: string;
  model?: ModelName;
  maxTokens?: number;
  tenantId: string;
}): Promise<string> {
  await checkQuota(tenantId, maxTokens);

  const genModel = genAI.getGenerativeModel({
    model,
    systemInstruction: systemPrompt,
  });

  const result = await genModel.generateContent({
    contents: [{ role: "user", parts: [{ text: userMessage }] }],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: 0.3,
    },
  });

  const response = result.response;
  const tokensUsed =
    (response.usageMetadata?.promptTokenCount ?? 0) +
    (response.usageMetadata?.candidatesTokenCount ?? 0);

  await recordUsage(tenantId, tokensUsed, model);

  return response.text();
}

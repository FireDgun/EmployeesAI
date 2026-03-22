import connectDB from "@/lib/db";
import { Tenant } from "@/models/Tenant";

export class QuotaExceededError extends Error {
  constructor(message = "AI quota exceeded. Upgrade your plan for more usage.") {
    super(message);
    this.name = "QuotaExceededError";
  }
}

export async function checkQuota(
  tenantId: string,
  estimatedTokens: number
): Promise<void> {
  await connectDB();

  const tenant = await Tenant.findById(tenantId).select("aiQuota status");
  if (!tenant) {
    throw new Error("Tenant not found");
  }

  if (tenant.status === "SUSPENDED" || tenant.status === "CANCELLED") {
    throw new Error("Account is suspended. Please contact support.");
  }

  const { tokensUsed, tokensLimit } = tenant.aiQuota;
  if (tokensUsed + estimatedTokens > tokensLimit) {
    throw new QuotaExceededError();
  }
}

export async function recordUsage(
  tenantId: string,
  actualTokens: number,
  model: string
): Promise<void> {
  await connectDB();

  await Tenant.findByIdAndUpdate(tenantId, {
    $inc: { "aiQuota.tokensUsed": actualTokens },
  });
}

export async function resetQuota(tenantId: string): Promise<void> {
  await connectDB();

  const now = new Date();
  const periodEnd = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  await Tenant.findByIdAndUpdate(tenantId, {
    $set: {
      "aiQuota.tokensUsed": 0,
      "aiQuota.periodStart": now,
      "aiQuota.periodEnd": periodEnd,
    },
  });
}

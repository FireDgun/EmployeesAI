import mongoose, { Schema, type Document } from "mongoose";

export interface IAiQuota {
  tokensUsed: number;
  tokensLimit: number;
  maxActiveJobs: number;
  maxCandidatesPerJob: number;
  periodStart: Date;
  periodEnd: Date;
}

export interface ITenant extends Document {
  name: string;
  slug: string;
  logoUrl?: string;
  plan: "FREE" | "BASIC" | "PROFESSIONAL" | "ENTERPRISE";
  status: "PENDING_PAYMENT" | "ACTIVE" | "SUSPENDED" | "CANCELLED";
  trialEndsAt?: Date;
  aiQuota: IAiQuota;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const aiQuotaSchema = new Schema<IAiQuota>(
  {
    tokensUsed: { type: Number, default: 0 },
    tokensLimit: { type: Number, default: 50_000 },
    maxActiveJobs: { type: Number, default: 1 },
    maxCandidatesPerJob: { type: Number, default: 5 },
    periodStart: { type: Date, default: Date.now },
    periodEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  },
  { _id: false }
);

const tenantSchema = new Schema<ITenant>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    logoUrl: String,
    plan: {
      type: String,
      enum: ["FREE", "BASIC", "PROFESSIONAL", "ENTERPRISE"],
      default: "FREE",
    },
    status: {
      type: String,
      enum: ["PENDING_PAYMENT", "ACTIVE", "SUSPENDED", "CANCELLED"],
      default: "ACTIVE",
    },
    trialEndsAt: Date,
    aiQuota: { type: aiQuotaSchema, default: () => ({}) },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

tenantSchema.index({ slug: 1 });

export const Tenant =
  mongoose.models.Tenant || mongoose.model<ITenant>("Tenant", tenantSchema);

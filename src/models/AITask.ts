import mongoose, { Schema, type Document, type Types } from "mongoose";

export type AITaskType =
  | "RESUME_ANALYSIS"
  | "QUESTION_GENERATION"
  | "INTERVIEW_ANALYSIS"
  | "REFERENCE_QUESTION_GENERATION"
  | "REFERENCE_ANALYSIS"
  | "CROSS_REFERENCE"
  | "SCORING"
  | "ONBOARDING_PLAN"
  | "EMPLOYER_DNA_ANALYSIS";

export type AITaskStatus =
  | "PENDING"
  | "PROCESSING"
  | "COMPLETED"
  | "FAILED"
  | "QUOTA_EXCEEDED";

export interface IAITask extends Document {
  tenantId: Types.ObjectId;
  type: AITaskType;
  status: AITaskStatus;
  entityType: string;
  entityId: string;
  input?: Record<string, unknown>;
  output?: Record<string, unknown>;
  error?: string;
  tokensUsed?: number;
  modelUsed?: string;
  attempts: number;
  startedAt?: Date;
  completedAt?: Date;
  createdAt: Date;
}

const aiTaskSchema = new Schema<IAITask>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "RESUME_ANALYSIS", "QUESTION_GENERATION", "INTERVIEW_ANALYSIS",
        "REFERENCE_QUESTION_GENERATION", "REFERENCE_ANALYSIS", "CROSS_REFERENCE",
        "SCORING", "ONBOARDING_PLAN", "EMPLOYER_DNA_ANALYSIS",
      ],
      required: true,
    },
    status: {
      type: String,
      enum: ["PENDING", "PROCESSING", "COMPLETED", "FAILED", "QUOTA_EXCEEDED"],
      default: "PENDING",
    },
    entityType: { type: String, required: true },
    entityId: { type: String, required: true },
    input: { type: Schema.Types.Mixed },
    output: { type: Schema.Types.Mixed },
    error: String,
    tokensUsed: Number,
    modelUsed: String,
    attempts: { type: Number, default: 0 },
    startedAt: Date,
    completedAt: Date,
  },
  { timestamps: true }
);

aiTaskSchema.index({ status: 1 });
aiTaskSchema.index({ entityType: 1, entityId: 1 });
aiTaskSchema.index({ tenantId: 1 });

export const AITask =
  mongoose.models.AITask || mongoose.model<IAITask>("AITask", aiTaskSchema);

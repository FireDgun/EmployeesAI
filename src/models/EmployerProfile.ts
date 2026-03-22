import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IDealBreaker {
  trait: string;
  minimumScore: number;
  alertMessage: string;
}

export interface IEmployerProfile extends Document {
  tenantId: Types.ObjectId;
  responses: Record<string, unknown>;
  managementStyle?: string;
  communicationStyle?: string;
  culturePriorities?: Record<string, number>;
  idealEmployeeTraits?: Array<{
    trait: string;
    importance: number;
    explanation: string;
  }>;
  redFlagTraits?: Array<{
    trait: string;
    severity: number;
    explanation: string;
  }>;
  workPatterns?: {
    overtimeExpectation: string;
    flexibilityLevel: string;
    pressureTolerance: string;
    autonomyLevel: string;
  };
  valuesProfile?: Record<string, number>;
  dealBreakers: IDealBreaker[];
  summary?: string;
  aiAnalysisVersion?: string;
  analyzedAt?: Date;
  isComplete: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const dealBreakerSchema = new Schema<IDealBreaker>(
  {
    trait: { type: String, required: true },
    minimumScore: { type: Number, required: true },
    alertMessage: { type: String, required: true },
  },
  { _id: false }
);

const employerProfileSchema = new Schema<IEmployerProfile>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    responses: { type: Schema.Types.Mixed, default: {} },
    managementStyle: String,
    communicationStyle: String,
    culturePriorities: { type: Schema.Types.Mixed },
    idealEmployeeTraits: [
      {
        trait: String,
        importance: Number,
        explanation: String,
      },
    ],
    redFlagTraits: [
      {
        trait: String,
        severity: Number,
        explanation: String,
      },
    ],
    workPatterns: {
      overtimeExpectation: String,
      flexibilityLevel: String,
      pressureTolerance: String,
      autonomyLevel: String,
    },
    valuesProfile: { type: Schema.Types.Mixed },
    dealBreakers: [dealBreakerSchema],
    summary: String,
    aiAnalysisVersion: String,
    analyzedAt: Date,
    isComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const EmployerProfile =
  mongoose.models.EmployerProfile ||
  mongoose.model<IEmployerProfile>("EmployerProfile", employerProfileSchema);

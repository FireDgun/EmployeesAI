import mongoose, { Schema, type Document, type Types } from "mongoose";

export type CandidateStatus =
  | "NEW"
  | "RESUME_UPLOADED"
  | "RESUME_ANALYZED"
  | "QUESTIONS_GENERATED"
  | "INTERVIEW_SCHEDULED"
  | "INTERVIEW_COMPLETED"
  | "INTERVIEW_ANALYZED"
  | "REFERENCES_PENDING"
  | "REFERENCES_COMPLETED"
  | "FULLY_ANALYZED"
  | "DECISION_MADE";

export type CandidateDecision = "SELECTED" | "SAVED" | "REJECTED";
export type Recommendation = "HIRE" | "BORDERLINE" | "DONT_HIRE";

export interface IFlag {
  type: "RED_FLAG" | "WARNING" | "INFO";
  source:
    | "RESUME"
    | "INTERVIEW"
    | "REFERENCE"
    | "CROSS_REFERENCE"
    | "DNA_MISMATCH";
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  relatedCriterion?: string;
  createdAt: Date;
}

export interface ICulturalMismatchAlert {
  trait: string;
  employerExpectation: number;
  candidateScore: number;
  gap: number;
  alertMessage: string;
  impactOnOverallScore: number;
}

export interface ICandidateScore {
  criterionId: string;
  criterionName: string;
  resumeScore?: number;
  interviewScore?: number;
  referenceScore?: number;
  compositeScore?: number;
  confidence?: number;
  explanation?: string;
}

export interface ICandidate extends Document {
  tenantId: Types.ObjectId;
  jobId: Types.ObjectId;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  linkedinUrl?: string;
  status: CandidateStatus;
  decision?: CandidateDecision;
  decisionAt?: Date;
  decisionNotes?: string;
  resumeFileUrl?: string;
  resumeFileName?: string;
  resumeText?: string;
  resumeParsedAt?: Date;
  resumeAnalysis?: Record<string, unknown>;
  interviewQuestions?: Array<Record<string, unknown>>;
  interviewAnalysis?: Record<string, unknown>;
  referenceQuestions?: Array<Record<string, unknown>>;
  referenceAnalysis?: Record<string, unknown>;
  crossReferenceAnalysis?: Record<string, unknown>;
  flags: IFlag[];
  culturalMismatchAlerts: ICulturalMismatchAlert[];
  onboardingPlan?: Record<string, unknown>;
  scores: ICandidateScore[];
  overallScore?: number;
  recommendation?: Recommendation;
  matchPercentage?: number;
  createdAt: Date;
  updatedAt: Date;
}

const flagSchema = new Schema<IFlag>(
  {
    type: { type: String, enum: ["RED_FLAG", "WARNING", "INFO"], required: true },
    source: {
      type: String,
      enum: ["RESUME", "INTERVIEW", "REFERENCE", "CROSS_REFERENCE", "DNA_MISMATCH"],
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, required: true },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: true,
    },
    relatedCriterion: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const culturalMismatchSchema = new Schema<ICulturalMismatchAlert>(
  {
    trait: { type: String, required: true },
    employerExpectation: { type: Number, required: true },
    candidateScore: { type: Number, required: true },
    gap: { type: Number, required: true },
    alertMessage: { type: String, required: true },
    impactOnOverallScore: { type: Number, required: true },
  },
  { _id: false }
);

const candidateScoreSchema = new Schema<ICandidateScore>(
  {
    criterionId: { type: String, required: true },
    criterionName: { type: String, required: true },
    resumeScore: Number,
    interviewScore: Number,
    referenceScore: Number,
    compositeScore: Number,
    confidence: Number,
    explanation: String,
  },
  { _id: false }
);

const candidateSchema = new Schema<ICandidate>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },
    jobId: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    email: String,
    phone: String,
    linkedinUrl: String,
    status: {
      type: String,
      enum: [
        "NEW", "RESUME_UPLOADED", "RESUME_ANALYZED", "QUESTIONS_GENERATED",
        "INTERVIEW_SCHEDULED", "INTERVIEW_COMPLETED", "INTERVIEW_ANALYZED",
        "REFERENCES_PENDING", "REFERENCES_COMPLETED", "FULLY_ANALYZED", "DECISION_MADE",
      ],
      default: "NEW",
    },
    decision: { type: String, enum: ["SELECTED", "SAVED", "REJECTED"] },
    decisionAt: Date,
    decisionNotes: String,
    resumeFileUrl: String,
    resumeFileName: String,
    resumeText: String,
    resumeParsedAt: Date,
    resumeAnalysis: { type: Schema.Types.Mixed },
    interviewQuestions: [{ type: Schema.Types.Mixed }],
    interviewAnalysis: { type: Schema.Types.Mixed },
    referenceQuestions: [{ type: Schema.Types.Mixed }],
    referenceAnalysis: { type: Schema.Types.Mixed },
    crossReferenceAnalysis: { type: Schema.Types.Mixed },
    flags: [flagSchema],
    culturalMismatchAlerts: [culturalMismatchSchema],
    onboardingPlan: { type: Schema.Types.Mixed },
    scores: [candidateScoreSchema],
    overallScore: Number,
    recommendation: { type: String, enum: ["HIRE", "BORDERLINE", "DONT_HIRE"] },
    matchPercentage: Number,
  },
  { timestamps: true }
);

candidateSchema.index({ tenantId: 1, jobId: 1 });
candidateSchema.index({ tenantId: 1, status: 1 });
candidateSchema.index({ overallScore: -1 });
candidateSchema.index({ resumeText: "text" });

export const Candidate =
  mongoose.models.Candidate ||
  mongoose.model<ICandidate>("Candidate", candidateSchema);

import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IInterviewerMetrics {
  insightDepth: number;
  questionQuality: number;
  coverageScore: number;
  improvementSuggestions: string[];
}

export interface IInterview extends Document {
  candidateId: Types.ObjectId;
  conductedById: Types.ObjectId;
  type: "PHONE" | "IN_PERSON" | "ZOOM" | "OTHER";
  scheduledAt?: Date;
  conductedAt?: Date;
  duration?: number;
  summary?: string;
  notes?: string;
  recordingUrl?: string;
  transcription?: string;
  transcribedAt?: Date;
  aiAnalysis?: Record<string, unknown>;
  analyzedAt?: Date;
  status: "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "ANALYZED" | "CANCELLED";
  interviewerMetrics?: IInterviewerMetrics;
  createdAt: Date;
  updatedAt: Date;
}

const interviewerMetricsSchema = new Schema<IInterviewerMetrics>(
  {
    insightDepth: { type: Number, min: 0, max: 100 },
    questionQuality: { type: Number, min: 0, max: 100 },
    coverageScore: { type: Number, min: 0, max: 100 },
    improvementSuggestions: [String],
  },
  { _id: false }
);

const interviewSchema = new Schema<IInterview>(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
      index: true,
    },
    conductedById: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: ["PHONE", "IN_PERSON", "ZOOM", "OTHER"],
      required: true,
    },
    scheduledAt: Date,
    conductedAt: Date,
    duration: Number,
    summary: String,
    notes: String,
    recordingUrl: String,
    transcription: String,
    transcribedAt: Date,
    aiAnalysis: { type: Schema.Types.Mixed },
    analyzedAt: Date,
    status: {
      type: String,
      enum: ["SCHEDULED", "IN_PROGRESS", "COMPLETED", "ANALYZED", "CANCELLED"],
      default: "SCHEDULED",
    },
    interviewerMetrics: interviewerMetricsSchema,
  },
  { timestamps: true }
);

export const Interview =
  mongoose.models.Interview ||
  mongoose.model<IInterview>("Interview", interviewSchema);

import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IReferenceCall {
  _id: Types.ObjectId;
  conductedById: Types.ObjectId;
  calledAt: Date;
  duration?: number;
  summary?: string;
  notes?: string;
  recordingUrl?: string;
  transcription?: string;
  transcribedAt?: Date;
  aiAnalysis?: {
    credibility: number;
    redFlags: string[];
    consistencyNotes: string[];
    scores: Record<string, number>;
  };
  analyzedAt?: Date;
}

export interface IReference extends Document {
  candidateId: Types.ObjectId;
  name: string;
  title?: string;
  company?: string;
  relationship?: string;
  phone?: string;
  email?: string;
  suggestedQuestions?: Array<{ question: string; purpose: string }>;
  status: "PENDING" | "CONTACTED" | "COMPLETED" | "UNABLE_TO_REACH" | "DECLINED";
  calls: IReferenceCall[];
  createdAt: Date;
  updatedAt: Date;
}

const referenceCallSchema = new Schema<IReferenceCall>(
  {
    conductedById: { type: Schema.Types.ObjectId, ref: "User", required: true },
    calledAt: { type: Date, default: Date.now },
    duration: Number,
    summary: String,
    notes: String,
    recordingUrl: String,
    transcription: String,
    transcribedAt: Date,
    aiAnalysis: {
      credibility: Number,
      redFlags: [String],
      consistencyNotes: [String],
      scores: { type: Schema.Types.Mixed },
    },
    analyzedAt: Date,
  }
);

const referenceSchema = new Schema<IReference>(
  {
    candidateId: {
      type: Schema.Types.ObjectId,
      ref: "Candidate",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    title: String,
    company: String,
    relationship: String,
    phone: String,
    email: String,
    suggestedQuestions: [
      {
        question: String,
        purpose: String,
      },
    ],
    status: {
      type: String,
      enum: ["PENDING", "CONTACTED", "COMPLETED", "UNABLE_TO_REACH", "DECLINED"],
      default: "PENDING",
    },
    calls: [referenceCallSchema],
  },
  { timestamps: true }
);

export const Reference =
  mongoose.models.Reference ||
  mongoose.model<IReference>("Reference", referenceSchema);

import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IJobCriterion {
  _id: Types.ObjectId;
  name: string;
  label: string;
  description?: string;
  weight: number;
  category: "PROFESSIONAL" | "PERSONALITY" | "CULTURAL_FIT" | "RISK";
}

export interface IJob extends Document {
  tenantId: Types.ObjectId;
  title: string;
  department?: string;
  location?: string;
  description?: string;
  status: "DRAFT" | "OPEN" | "ON_HOLD" | "CLOSED" | "FILLED";
  employerProfileId?: Types.ObjectId;
  idealProfile?: Record<string, unknown>;
  criteria: IJobCriterion[];
  createdAt: Date;
  updatedAt: Date;
  closedAt?: Date;
}

const jobCriterionSchema = new Schema<IJobCriterion>({
  name: { type: String, required: true },
  label: { type: String, required: true },
  description: String,
  weight: { type: Number, default: 1.0, min: 0, max: 1 },
  category: {
    type: String,
    enum: ["PROFESSIONAL", "PERSONALITY", "CULTURAL_FIT", "RISK"],
    default: "PROFESSIONAL",
  },
});

const jobSchema = new Schema<IJob>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    title: { type: String, required: true },
    department: String,
    location: String,
    description: String,
    status: {
      type: String,
      enum: ["DRAFT", "OPEN", "ON_HOLD", "CLOSED", "FILLED"],
      default: "DRAFT",
    },
    employerProfileId: { type: Schema.Types.ObjectId, ref: "EmployerProfile" },
    idealProfile: { type: Schema.Types.Mixed },
    criteria: [jobCriterionSchema],
    closedAt: Date,
  },
  { timestamps: true }
);

jobSchema.index({ tenantId: 1, status: 1 });

export const Job =
  mongoose.models.Job || mongoose.model<IJob>("Job", jobSchema);

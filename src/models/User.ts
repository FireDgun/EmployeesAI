import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IInterviewerStats {
  totalInterviews: number;
  avgInsightDepth: number;
  avgQuestionQuality: number;
  lastCalculatedAt: Date;
}

export interface IUser extends Document {
  tenantId: Types.ObjectId;
  email: string;
  name?: string;
  passwordHash?: string;
  image?: string;
  role: "SUPER_ADMIN" | "ORG_OWNER" | "DEPARTMENT_MANAGER" | "RECRUITER";
  departmentId?: string;
  permissions: string[];
  isActive: boolean;
  emailVerified?: Date;
  accounts: Array<{
    provider: string;
    providerAccountId: string;
    access_token?: string;
    refresh_token?: string;
    expires_at?: number;
    token_type?: string;
    scope?: string;
    id_token?: string;
  }>;
  interviewerStats: IInterviewerStats;
  createdAt: Date;
  updatedAt: Date;
}

const interviewerStatsSchema = new Schema<IInterviewerStats>(
  {
    totalInterviews: { type: Number, default: 0 },
    avgInsightDepth: { type: Number, default: 0 },
    avgQuestionQuality: { type: Number, default: 0 },
    lastCalculatedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const accountSchema = new Schema(
  {
    provider: { type: String, required: true },
    providerAccountId: { type: String, required: true },
    access_token: String,
    refresh_token: String,
    expires_at: Number,
    token_type: String,
    scope: String,
    id_token: String,
  },
  { _id: false }
);

const userSchema = new Schema<IUser>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      index: true,
    },
    email: { type: String, required: true, unique: true, lowercase: true },
    name: String,
    passwordHash: String,
    image: String,
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "ORG_OWNER", "DEPARTMENT_MANAGER", "RECRUITER"],
      default: "RECRUITER",
    },
    departmentId: String,
    permissions: [{ type: String }],
    isActive: { type: Boolean, default: true },
    emailVerified: Date,
    accounts: [accountSchema],
    interviewerStats: { type: interviewerStatsSchema, default: () => ({}) },
  },
  { timestamps: true }
);

userSchema.index({ email: 1 });
userSchema.index({ tenantId: 1 });

export const User =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);

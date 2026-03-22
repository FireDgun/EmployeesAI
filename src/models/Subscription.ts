import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IPayment {
  amount: number;
  currency: "ILS";
  status: "SUCCESS" | "FAILED" | "PENDING";
  meshulamTransactionId: string;
  paidAt: Date;
}

export interface ISubscription extends Document {
  tenantId: Types.ObjectId;
  meshulamCustomerId?: string;
  meshulamSubscriptionId?: string;
  meshulamTokenId?: string;
  plan: "FREE" | "BASIC" | "PROFESSIONAL" | "ENTERPRISE";
  status: "ACTIVE" | "PAST_DUE" | "CANCELLED" | "TRIALING";
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  payments: IPayment[];
  createdAt: Date;
  updatedAt: Date;
}

const paymentSchema = new Schema<IPayment>(
  {
    amount: { type: Number, required: true },
    currency: { type: String, enum: ["ILS"], default: "ILS" },
    status: {
      type: String,
      enum: ["SUCCESS", "FAILED", "PENDING"],
      required: true,
    },
    meshulamTransactionId: { type: String, required: true },
    paidAt: { type: Date, required: true },
  },
  { _id: false }
);

const subscriptionSchema = new Schema<ISubscription>(
  {
    tenantId: {
      type: Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
      unique: true,
    },
    meshulamCustomerId: String,
    meshulamSubscriptionId: String,
    meshulamTokenId: String,
    plan: {
      type: String,
      enum: ["FREE", "BASIC", "PROFESSIONAL", "ENTERPRISE"],
      default: "FREE",
    },
    status: {
      type: String,
      enum: ["ACTIVE", "PAST_DUE", "CANCELLED", "TRIALING"],
      default: "ACTIVE",
    },
    currentPeriodStart: { type: Date, default: Date.now },
    currentPeriodEnd: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    cancelAtPeriodEnd: { type: Boolean, default: false },
    payments: [paymentSchema],
  },
  { timestamps: true }
);

export const Subscription =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>("Subscription", subscriptionSchema);

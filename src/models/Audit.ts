import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import type { AuditEngineResult, AuditLineInput } from "@/lib/audit/types";

const LineInputSchema = new Schema(
  {
    toolId: { type: String, required: true },
    planId: { type: String, required: true },
    seats: { type: Number, required: true, min: 0 },
    monthlySpend: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const RecommendationSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    currentSetup: { type: String, required: true },
    recommendedSetup: { type: String, required: true },
    estimatedMonthlySavings: { type: Number, required: true },
    reasoning: { type: String, required: true },
    confidence: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },
    toolId: { type: String },
  },
  { _id: false }
);

const AuditEngineResultSchema = new Schema(
  {
    lineItems: [
      {
        toolId: String,
        planId: String,
        seats: Number,
        reportedMonthlySpend: Number,
        benchmarkMonthlySpend: Number,
        varianceVsBenchmark: Number,
        notes: [String],
      },
    ],
    recommendations: [RecommendationSchema],
    totals: {
      reportedMonthly: { type: Number, required: true },
      benchmarkMonthly: { type: Number, required: true },
      potentialMonthlySavings: { type: Number, required: true },
      potentialYearlySavings: { type: Number, required: true },
    },
    confidence: {
      type: String,
      enum: ["low", "medium", "high"],
      required: true,
    },
    headline: { type: String, required: true },
    isAlreadyOptimized: { type: Boolean, required: true },
  },
  { _id: false }
);

const AuditSchema = new Schema(
  {
    input: {
      teamSize: { type: Number, required: true, min: 1 },
      useCase: { type: String, required: true },
      lines: { type: [LineInputSchema], required: true },
    },
    result: { type: AuditEngineResultSchema, required: true },
    aiSummary: { type: String },
    aiModel: { type: String },
    aiGeneratedAt: { type: Date },
    shareSlug: { type: String, unique: true, sparse: true, index: true },
    clientSessionId: { type: String, index: true },
  },
  { timestamps: true }
);

export type AuditDocument = InferSchemaType<typeof AuditSchema> & {
  _id: mongoose.Types.ObjectId;
  result: AuditEngineResult;
  input: { teamSize: number; useCase: string; lines: AuditLineInput[] };
};

export const AuditModel: Model<AuditDocument> =
  (mongoose.models.Audit as Model<AuditDocument> | undefined) ??
  mongoose.model<AuditDocument>("Audit", AuditSchema);

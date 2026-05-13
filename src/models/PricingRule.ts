import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

/**
 * Optional DB-backed overrides for pricing benchmarks (versioned).
 * Primary catalog lives in code — see `src/lib/audit/pricing.ts`.
 */
const PricingRuleSchema = new Schema(
  {
    toolId: { type: String, required: true, index: true },
    planId: { type: String, required: true },
    version: { type: Number, required: true, default: 1 },
    pricePerSeatMonthly: { type: Number },
    flatMonthly: { type: Number },
    notes: { type: String },
    effectiveFrom: { type: Date, default: Date.now },
    effectiveTo: { type: Date },
  },
  { timestamps: true }
);

PricingRuleSchema.index({ toolId: 1, planId: 1, version: -1 });

export type PricingRuleDocument = InferSchemaType<typeof PricingRuleSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const PricingRuleModel: Model<PricingRuleDocument> =
  (mongoose.models.PricingRule as Model<PricingRuleDocument> | undefined) ??
  mongoose.model<PricingRuleDocument>("PricingRule", PricingRuleSchema);

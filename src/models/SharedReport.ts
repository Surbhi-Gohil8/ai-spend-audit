import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

/** Denormalized public snapshot for fast reads and OG. */
const SharedReportSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    auditId: { type: Schema.Types.ObjectId, ref: "Audit", required: true },
    publicPayload: {
      headline: { type: String, required: true },
      monthlySavings: { type: Number, required: true },
      yearlySavings: { type: Number, required: true },
      confidence: { type: String, required: true },
      recommendationCount: { type: Number, required: true },
      isAlreadyOptimized: { type: Boolean, required: true },
      toolLabels: [{ type: String }],
      topRecommendations: [
        {
          title: { type: String, required: true },
          estimatedMonthlySavings: { type: Number, required: true },
          reasoning: { type: String, required: true },
        },
      ],
    },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type SharedReportDocument = InferSchemaType<typeof SharedReportSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const SharedReportModel: Model<SharedReportDocument> =
  (mongoose.models.SharedReport as Model<SharedReportDocument> | undefined) ??
  mongoose.model<SharedReportDocument>("SharedReport", SharedReportSchema);

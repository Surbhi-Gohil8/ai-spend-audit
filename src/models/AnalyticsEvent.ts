import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AnalyticsEventSchema = new Schema(
  {
    type: {
      type: String,
      required: true,
      enum: [
        "page_view",
        "audit_started",
        "audit_completed",
        "share_created",
        "lead_submitted",
        "export_clicked",
      ],
      index: true,
    },
    path: { type: String },
    sessionId: { type: String, index: true },
    metadata: { type: Schema.Types.Mixed },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export type AnalyticsEventDocument = InferSchemaType<typeof AnalyticsEventSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const AnalyticsEventModel: Model<AnalyticsEventDocument> =
  (mongoose.models.AnalyticsEvent as Model<AnalyticsEventDocument> | undefined) ??
  mongoose.model<AnalyticsEventDocument>("AnalyticsEvent", AnalyticsEventSchema);

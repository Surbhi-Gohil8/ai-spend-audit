import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const LeadSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    companyName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    teamSize: { type: Number, required: true, min: 1 },
    auditId: { type: Schema.Types.ObjectId, ref: "Audit", required: true, index: true },
    ipHash: { type: String, index: true },
    userAgent: { type: String },
    emailSentAt: { type: Date },
    honeypot: { type: String },
  },
  { timestamps: true }
);

LeadSchema.index({ createdAt: -1 });

export type LeadDocument = InferSchemaType<typeof LeadSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const LeadModel: Model<LeadDocument> =
  (mongoose.models.Lead as Model<LeadDocument> | undefined) ??
  mongoose.model<LeadDocument>("Lead", LeadSchema);

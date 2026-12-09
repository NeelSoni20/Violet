import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const revenueEntrySchema = new Schema(
  {
    order: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "REFUND"],
      default: "SALE",
      required: true,
      index: true,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    note: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

revenueEntrySchema.index({ createdAt: 1, type: 1 });

export type RevenueEntryDocument = InferSchemaType<typeof revenueEntrySchema> & {
  _id: mongoose.Types.ObjectId;
};

const RevenueEntry: Model<RevenueEntryDocument> =
  (mongoose.models.RevenueEntry as Model<RevenueEntryDocument>) ||
  mongoose.model<RevenueEntryDocument>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;

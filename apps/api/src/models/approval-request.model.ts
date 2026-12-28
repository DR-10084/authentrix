import { Schema, model, type InferSchemaType } from "mongoose";

const approvalRequestSchema = new Schema(
  {
    operation: { type: String, enum: ["customer.delete"], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "expired", "executed", "failed"],
      default: "pending",
      required: true,
    },
    requestedBy: { type: Schema.Types.ObjectId, ref: "Employee", required: true },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "Employee" },
    reviewedAt: { type: Date },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true },
);

export type ApprovalRequest = InferSchemaType<typeof approvalRequestSchema>;
export const ApprovalRequestModel = model("ApprovalRequest", approvalRequestSchema);
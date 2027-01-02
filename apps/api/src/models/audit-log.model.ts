import { Schema, model, type InferSchemaType } from "mongoose";

const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "Employee" },
    action: {
      type: String,
      enum: [
        "auth.login",
        "customer.list",
        "customer.read",
        "customer.delete",
        "employee.delete",
        "approval.create",
        "approval.approve",
        "approval.reject",
        "access.denied",
        "request.failed",
      ],
      required: true,
    },
    targetType: { type: String, enum: ["customer", "employee", "approvalRequest"] },
    targetId: { type: Schema.Types.ObjectId },
    result: { type: String, enum: ["success", "denied", "failure"], required: true },
    route: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export type AuditLog = InferSchemaType<typeof auditLogSchema>;
export const AuditLogModel = model("AuditLog", auditLogSchema);
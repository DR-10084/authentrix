import { HttpError } from "../errors/http-error.js";
import { ApprovalRequestModel } from "../models/approval-request.model.js";
import type { CreateApprovalRequestInput } from "../validators/approval-request.schema.js";
import { getCustomer } from "./customer.service.js";

const EXPIRY_MS = 24 * 60 * 60 * 1000;

export async function createApprovalRequest(data: CreateApprovalRequestInput, userId: string) {
  await getCustomer(data.targetId);

  const existing = await ApprovalRequestModel.findOne({
    operation: data.operation,
    targetId: data.targetId,
    status: "pending",
    expiresAt: { $gt: new Date() },
  });
  if (existing) throw new HttpError(409, "A pending request already exists for this record");

  return ApprovalRequestModel.create({
    operation: data.operation,
    targetId: data.targetId,
    requestedBy: userId,
    expiresAt: new Date(Date.now() + EXPIRY_MS),
  });
}

export async function listPendingApprovalRequests() {
  return ApprovalRequestModel.find({ status: "pending", expiresAt: { $gt: new Date() } })
    .populate("requestedBy", "name email role")
    .sort({ createdAt: -1 })
    .limit(50);
}
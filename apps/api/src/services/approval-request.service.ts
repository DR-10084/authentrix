import { isObjectIdOrHexString } from "mongoose";
import { HttpError } from "../errors/http-error.js";
import { ApprovalRequestModel } from "../models/approval-request.model.js";
import type { CreateApprovalRequestInput } from "../validators/approval-request.schema.js";
import { recordAudit } from "./audit-log.service.js";
import { deleteCustomer, getCustomer } from "./customer.service.js";
import { deleteEmployee, getEmployee } from "./employee.service.js";

const EXPIRY_MS = 24 * 60 * 60 * 1000;

async function expireOldRequests() {
  await ApprovalRequestModel.updateMany(
    { status: "pending", expiresAt: { $lte: new Date() } },
    { status: "expired" },
  );
}

export async function createApprovalRequest(
  data: CreateApprovalRequestInput,
  userId: string,
  role: string,
) {
  await expireOldRequests();

  if (data.operation === "employee.delete") {
    if (role !== "admin") {
      await recordAudit({ actorId: userId, action: "access.denied", result: "denied" });
      throw new HttpError(403, "Only an admin can request an employee deletion");
    }
    if (data.targetId === userId) {
      throw new HttpError(400, "You cannot request your own deletion");
    }
    await getEmployee(data.targetId);
  } else {
    await getCustomer(data.targetId);
  }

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




const STUCK_MS = 5 * 60 * 1000;

async function failStuckRequests() {
  const stuck = await ApprovalRequestModel.find({
    status: "approved",
    reviewedAt: { $lte: new Date(Date.now() - STUCK_MS) },
  });

  for (const request of stuck) {
    request.status = "failed";
    await request.save();

    const isEmployee = request.operation === "employee.delete";
    await recordAudit({
      actorId: request.reviewedBy?.toString(),
      action: isEmployee ? "employee.delete" : "customer.delete",
      targetType: isEmployee ? "employee" : "customer",
      targetId: request.targetId.toString(),
      result: "failure",
    });
  }
}

export async function listPendingApprovalRequests() {
  await failStuckRequests();
  await expireOldRequests();
  return ApprovalRequestModel.find({ status: "pending", expiresAt: { $gt: new Date() } })
    .populate("requestedBy", "name email role")
    .sort({ createdAt: -1 })
    .limit(50);
}







export async function rejectApprovalRequest(id: string, reviewerId: string) {
  if (!isObjectIdOrHexString(id)) throw new HttpError(400, "Invalid approval request id");

  const rejected = await ApprovalRequestModel.findOneAndUpdate(
    { _id: id, status: "pending", expiresAt: { $gt: new Date() } },
    { status: "rejected", reviewedBy: reviewerId, reviewedAt: new Date() },
    { returnDocument: "after" },
  );
  if (rejected) return rejected;

  const exists = await ApprovalRequestModel.exists({ _id: id });
  if (!exists) throw new HttpError(404, "Approval request not found");
  throw new HttpError(409, "This request is no longer pending");
}

export async function approveApprovalRequest(id: string, reviewerId: string) {
  if (!isObjectIdOrHexString(id)) throw new HttpError(400, "Invalid approval request id");

  const approved = await ApprovalRequestModel.findOneAndUpdate(
    { _id: id, status: "pending", expiresAt: { $gt: new Date() }, requestedBy: { $ne: reviewerId } },
    { status: "approved", reviewedBy: reviewerId, reviewedAt: new Date() },
    { returnDocument: "after" },
  );

  if (!approved) {
    const existing = await ApprovalRequestModel.findById(id);
    if (!existing) throw new HttpError(404, "Approval request not found");
    if (existing.requestedBy.toString() === reviewerId) {
      await recordAudit({
        actorId: reviewerId,
        action: "approval.approve",
        targetType: "approvalRequest",
        targetId: id,
        result: "denied",
      });
      throw new HttpError(403, "You cannot approve your own request");
    }
    throw new HttpError(409, "This request is no longer pending");
  }

  const isEmployee = approved.operation === "employee.delete";

  try {
    if (isEmployee) {
      await deleteEmployee(approved.targetId.toString());
    } else {
      await deleteCustomer(approved.targetId.toString());
    }
  } catch (error) {
    approved.status = "failed";
    await approved.save();
    await recordAudit({
      actorId: reviewerId,
      action: isEmployee ? "employee.delete" : "customer.delete",
      targetType: isEmployee ? "employee" : "customer",
      targetId: approved.targetId.toString(),
      result: "failure",
    });
    throw error;
  }

  approved.status = "executed";
  return approved.save();
}

export async function getApprovalRequest(id: string, userId: string, role: string) {
  if (!isObjectIdOrHexString(id)) throw new HttpError(400, "Invalid approval request id");

  const request = await ApprovalRequestModel.findById(id);
  if (!request || (role !== "admin" && request.requestedBy.toString() !== userId)) {
    throw new HttpError(404, "Approval request not found");
  }

  if (request.status === "pending" && request.expiresAt <= new Date()) {
    request.status = "expired";
    await request.save();
  }
  return request;
}
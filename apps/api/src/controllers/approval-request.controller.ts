import type { Request, Response } from "express";
import * as approvalRequestService from "../services/approval-request.service.js";
import { recordAudit } from "../services/audit-log.service.js";
import { createApprovalRequestSchema } from "../validators/approval-request.schema.js";

export async function create(req: Request, res: Response) {
  const data = createApprovalRequestSchema.parse(req.body);
  const { id: userId, role } = res.locals.user;
  const approvalRequest = await approvalRequestService.createApprovalRequest(data, userId, role);
  await recordAudit({
    actorId: userId,
    action: "approval.create",
    targetType: "approvalRequest",
    targetId: approvalRequest.id,
    result: "success",
  });
  res.status(201).json(approvalRequest);
}

export async function listPending(_req: Request, res: Response) {
  res.json(await approvalRequestService.listPendingApprovalRequests());
}

export async function reject(req: Request<{ id: string }>, res: Response) {
  const rejected = await approvalRequestService.rejectApprovalRequest(req.params.id, res.locals.user.id);
  await recordAudit({
    actorId: res.locals.user.id,
    action: "approval.reject",
    targetType: "approvalRequest",
    targetId: rejected.id,
    result: "success",
  });
  res.json(rejected);
}

export async function approve(req: Request<{ id: string }>, res: Response) {
  const executed = await approvalRequestService.approveApprovalRequest(req.params.id, res.locals.user.id);
  await recordAudit({
    actorId: res.locals.user.id,
    action: "approval.approve",
    targetType: "approvalRequest",
    targetId: executed.id,
    result: "success",
  });
  await recordAudit({
    actorId: res.locals.user.id,
    action: executed.operation,
    targetType: executed.operation === "employee.delete" ? "employee" : "customer",
    targetId: executed.targetId.toString(),
    result: "success",
  });
  res.json(executed);
}

export async function getById(req: Request<{ id: string }>, res: Response) {
  const { id: userId, role } = res.locals.user;
  res.json(await approvalRequestService.getApprovalRequest(req.params.id, userId, role));
}
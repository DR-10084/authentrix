import type { Request, Response } from "express";
import * as approvalRequestService from "../services/approval-request.service.js";
import { createApprovalRequestSchema } from "../validators/approval-request.schema.js";

export async function create(req: Request, res: Response) {
  const data = createApprovalRequestSchema.parse(req.body);
  const approvalRequest = await approvalRequestService.createApprovalRequest(data, res.locals.user.id);
  res.status(201).json(approvalRequest);
}

export async function listPending(_req: Request, res: Response) {
  res.json(await approvalRequestService.listPendingApprovalRequests());
}

export async function reject(req: Request<{ id: string }>, res: Response) {
  res.json(await approvalRequestService.rejectApprovalRequest(req.params.id, res.locals.user.id));
}

export async function approve(req: Request<{ id: string }>, res: Response) {
  res.json(await approvalRequestService.approveApprovalRequest(req.params.id, res.locals.user.id));
}
export async function getById(req: Request<{ id: string }>, res: Response) {
  const { id: userId, role } = res.locals.user;
  res.json(await approvalRequestService.getApprovalRequest(req.params.id, userId, role));
}
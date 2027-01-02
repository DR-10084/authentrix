import type { Request, Response } from "express";
import * as approvalRequestService from "../services/approval-request.service.js";
import { recordAudit } from "../services/audit-log.service.js";
import * as employeeService from "../services/employee.service.js";
import { createEmployeeSchema, updateEmployeeSchema } from "../validators/employee.schema.js";

type IdParams = { id: string };

export async function create(req: Request, res: Response) {
  const data = createEmployeeSchema.parse(req.body);
  res.status(201).json(await employeeService.createEmployee(data));
}

export async function list(_req: Request, res: Response) {
  res.json(await employeeService.listEmployees());
}

export async function getById(req: Request<IdParams>, res: Response) {
  res.json(await employeeService.getEmployee(req.params.id));
}

export async function update(req: Request<IdParams>, res: Response) {
  const data = updateEmployeeSchema.parse(req.body);
  res.json(await employeeService.updateEmployee(req.params.id, data));
}

export async function remove(req: Request<IdParams>, res: Response) {
  const { id: userId, role } = res.locals.user;
  const approvalRequest = await approvalRequestService.createApprovalRequest(
    { operation: "employee.delete", targetId: req.params.id },
    userId,
    role,
  );
  await recordAudit({
    actorId: userId,
    action: "approval.create",
    targetType: "approvalRequest",
    targetId: approvalRequest.id,
    result: "success",
  });
  res.status(202).json(approvalRequest);
}
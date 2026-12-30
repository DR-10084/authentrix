import type { Request, Response } from "express";
import * as auditLogService from "../services/audit-log.service.js";

export async function list(_req: Request, res: Response) {
  res.json(await auditLogService.listAuditLogs());
}
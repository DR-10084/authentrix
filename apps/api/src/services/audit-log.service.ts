import { AuditLogModel, type AuditLog } from "../models/audit-log.model.js";

type AuditEntry = {
  actorId?: string;
  action: AuditLog["action"];
  targetType?: "customer" | "employee" | "approvalRequest";
  targetId?: string;
  route?: string;
  result: AuditLog["result"];
};

export async function recordAudit(entry: AuditEntry): Promise<void> {
  try {
    await AuditLogModel.create(entry);
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}

export async function listAuditLogs() {
  return AuditLogModel.find().populate("actorId", "name email role").sort({ createdAt: -1 }).limit(50);
}


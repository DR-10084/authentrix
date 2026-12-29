import { AuditLogModel, type AuditLog } from "../models/audit-log.model.js";

type AuditEntry = {
  actorId?: string;
  action: AuditLog["action"];
  targetType?: "customer" | "approvalRequest";
  targetId?: string;
  result: AuditLog["result"];
};

export async function recordAudit(entry: AuditEntry): Promise<void> {
  try {
    await AuditLogModel.create(entry);
  } catch (error) {
    console.error("Failed to write audit log:", error);
  }
}
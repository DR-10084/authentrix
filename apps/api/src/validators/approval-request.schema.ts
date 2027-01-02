import { z } from "zod";

export const createApprovalRequestSchema = z.strictObject({
  operation: z.enum(["customer.delete", "employee.delete"]),
  targetId: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid target id"),
});

export type CreateApprovalRequestInput = z.infer<typeof createApprovalRequestSchema>;
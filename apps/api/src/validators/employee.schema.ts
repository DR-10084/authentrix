import { z } from "zod";

export const createEmployeeSchema = z.strictObject({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
    password: z.string().min(8).max(128),
  role: z.enum(["admin", "manager", "support"]).optional(),
  department: z.string().trim().min(1),
  status: z.enum(["active", "inactive"]).optional(),
});

export const updateEmployeeSchema = createEmployeeSchema
  .partial()
  .omit({ password: true })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;
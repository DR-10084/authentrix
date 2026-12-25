import { Schema, model, type InferSchemaType } from "mongoose";

const employeeSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: {
      type: String,
      select: false,
    },
    role: { type: String, enum: ["admin", "manager", "support"], default: "support", required: true },
    department: { type: String, required: true, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active", required: true },
  },
  { timestamps: true },
);

export type Employee = InferSchemaType<typeof employeeSchema>;
export const EmployeeModel = model("Employee", employeeSchema);
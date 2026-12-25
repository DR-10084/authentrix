import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../errors/http-error.js";
import { EmployeeModel } from "../models/employee.model.js";
import { verifyPassword } from "../utils/password.js";
import type { LoginInput } from "../validators/auth.schema.js";

export async function login({ email, password }: LoginInput) {
  const employee = await EmployeeModel.findOne({ email }).select("+passwordHash");

  if (!employee?.passwordHash || employee.status !== "active") {
    throw new HttpError(401, "Invalid email or password");
  }

  const matches = await verifyPassword(employee.passwordHash, password);
  if (!matches) throw new HttpError(401, "Invalid email or password");

  const token = jwt.sign({ sub: employee.id }, env.JWT_SECRET, { expiresIn: "1h" });
  return { token };
}
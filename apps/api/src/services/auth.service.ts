import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../errors/http-error.js";
import { EmployeeModel } from "../models/employee.model.js";
import { verifyPassword } from "../utils/password.js";
import type { LoginInput } from "../validators/auth.schema.js";
import { recordAudit } from "./audit-log.service.js";

export async function login({ email, password }: LoginInput) {
  const employee = await EmployeeModel.findOne({ email }).select("+passwordHash");

  if (!employee?.passwordHash || employee.status !== "active") {
    await recordAudit({ actorId: employee?.id, action: "auth.login", result: "denied" });
    throw new HttpError(401, "Invalid email or password");
  }

  const matches = await verifyPassword(employee.passwordHash, password);
  if (!matches) {
    await recordAudit({ actorId: employee.id, action: "auth.login", result: "denied" });
    throw new HttpError(401, "Invalid email or password");
  }

  await recordAudit({ actorId: employee.id, action: "auth.login", result: "success" });
  const token = jwt.sign({ sub: employee.id }, env.JWT_SECRET, { expiresIn: "1h" });
  return { token };
}
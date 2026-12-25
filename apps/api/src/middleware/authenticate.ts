import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { HttpError } from "../errors/http-error.js";
import { EmployeeModel } from "../models/employee.model.js";

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  const [scheme, token] = req.headers.authorization?.split(" ") ?? [];
  if (scheme !== "Bearer" || !token) throw new HttpError(401, "Authentication required");

  let id: string | undefined;
  try {
    const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: ["HS256"] });
    if (typeof payload !== "string") id = payload.sub;
  } catch {
    throw new HttpError(401, "Invalid or expired token");
  }

  const employee = await EmployeeModel.findById(id);
  if (!employee || employee.status !== "active") {
    throw new HttpError(401, "Invalid or expired token");
  }

  res.locals.user = { id: employee.id, role: employee.role };
  next();
}
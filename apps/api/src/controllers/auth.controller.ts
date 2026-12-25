import type { Request, Response } from "express";
import { login } from "../services/auth.service.js";
import { loginSchema } from "../validators/auth.schema.js";

export async function loginHandler(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const result = await login(data);
  res.json(result);
}
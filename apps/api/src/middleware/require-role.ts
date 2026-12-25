import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../errors/http-error.js";

export function requireRole(...allowed: string[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    if (!allowed.includes(res.locals.user?.role)) {
      throw new HttpError(403, "You do not have permission to do this");
    }
    next();
  };
}
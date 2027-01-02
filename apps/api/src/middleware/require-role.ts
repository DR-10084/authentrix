import type { Request, Response, NextFunction } from "express";
import { HttpError } from "../errors/http-error.js";
import { recordAudit } from "../services/audit-log.service.js";

export function requireRole(...allowed: string[]) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!allowed.includes(res.locals.user?.role)) {
      
    await recordAudit({
        actorId: res.locals.user?.id,
        action: "access.denied",
        result: "denied",
        route: `${req.method} ${req.originalUrl}`,
      });
      throw new HttpError(403, "You do not have permission to do this");
    }
    next();
  };
}
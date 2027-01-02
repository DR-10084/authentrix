import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "../errors/http-error.js";
import { recordAudit } from "../services/audit-log.service.js";

export const errorHandler: ErrorRequestHandler = (error, req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.message });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({ error: "Validation failed", issues: error.issues });
    return;
  }

  if (error?.code === 11000) {
    res.status(409).json({ error: "A record with that value already exists" });
    return;
  }

  if (error?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

    void recordAudit({
    actorId: res.locals.user?.id,
    action: "request.failed",
    result: "failure",
    route: `${req.method} ${req.originalUrl}`,
  });

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
};
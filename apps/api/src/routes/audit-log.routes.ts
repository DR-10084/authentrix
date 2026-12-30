import { Router } from "express";
import * as auditLogController from "../controllers/audit-log.controller.js";

export const auditLogRouter = Router();

auditLogRouter.get("/", auditLogController.list);
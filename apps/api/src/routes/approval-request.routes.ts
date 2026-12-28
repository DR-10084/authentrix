import { Router } from "express";
import * as approvalRequestController from "../controllers/approval-request.controller.js";
import { requireRole } from "../middleware/require-role.js";

export const approvalRequestRouter = Router();

approvalRequestRouter.post("/", requireRole("admin", "manager"), approvalRequestController.create);

approvalRequestRouter.get("/", requireRole("admin"), approvalRequestController.listPending);
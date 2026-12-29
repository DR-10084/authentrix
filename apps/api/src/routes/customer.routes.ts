import { Router } from "express";
import * as customerController from "../controllers/customer.controller.js";
import { requireRole } from "../middleware/require-role.js";

export const customerRouter = Router();

customerRouter.post("/", requireRole("admin","manager"),customerController.create);
customerRouter.get("/", customerController.list);
customerRouter.get("/:id", customerController.getById);
customerRouter.patch("/:id", requireRole("admin","manager"), customerController.update);
//customerRouter.delete("/:id", requireRole("admin"), customerController.remove);
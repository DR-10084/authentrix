import { Router } from "express";
import * as customerController from "../controllers/customer.controller.js";

export const customerRouter = Router();

customerRouter.post("/", customerController.create);
customerRouter.get("/", customerController.list);
customerRouter.get("/:id", customerController.getById);
customerRouter.patch("/:id", customerController.update);
customerRouter.delete("/:id", customerController.remove);
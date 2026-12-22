import { Router } from "express";
import * as employeeController from "../controllers/employee.controller.js";

export const employeeRouter = Router();

employeeRouter.post("/", employeeController.create);
employeeRouter.get("/", employeeController.list);
employeeRouter.get("/:id", employeeController.getById);
employeeRouter.patch("/:id", employeeController.update);
employeeRouter.delete("/:id", employeeController.remove);
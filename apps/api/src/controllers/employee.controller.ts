import type { Request, Response } from "express";
import * as employeeService from "../services/employee.service.js";
import { createEmployeeSchema, updateEmployeeSchema } from "../validators/employee.schema.js";

type IdParams = { id: string };

export async function create(req: Request, res: Response) {
  const data = createEmployeeSchema.parse(req.body);
  res.status(201).json(await employeeService.createEmployee(data));
}

export async function list(_req: Request, res: Response) {
  res.json(await employeeService.listEmployees());
}

export async function getById(req: Request<IdParams>, res: Response) {
  res.json(await employeeService.getEmployee(req.params.id));
}

export async function update(req: Request<IdParams>, res: Response) {
  const data = updateEmployeeSchema.parse(req.body);
  res.json(await employeeService.updateEmployee(req.params.id, data));
}

export async function remove(req: Request<IdParams>, res: Response) {
  await employeeService.deleteEmployee(req.params.id);
  res.status(204).end();
}
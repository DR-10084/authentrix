import type { Request, Response } from "express";
import { recordAudit } from "../services/audit-log.service.js";
import * as customerService from "../services/customer.service.js";
import { createCustomerSchema, updateCustomerSchema } from "../validators/customer.schema.js";

type IdParams = { id: string };

export async function create(req: Request, res: Response) {
  const data = createCustomerSchema.parse(req.body);
  res.status(201).json(await customerService.createCustomer(data));
}

export async function list(_req: Request, res: Response) {
  const customers = await customerService.listCustomers();
  await recordAudit({ actorId: res.locals.user.id, action: "customer.list", result: "success" });
  res.json(customers);
}

export async function getById(req: Request<IdParams>, res: Response) {
  const customer = await customerService.getCustomer(req.params.id);
  await recordAudit({
    actorId: res.locals.user.id,
    action: "customer.read",
    targetType: "customer",
    targetId: req.params.id,
    result: "success",
  });
  res.json(customer);
}

export async function update(req: Request<IdParams>, res: Response) {
  const data = updateCustomerSchema.parse(req.body);
  res.json(await customerService.updateCustomer(req.params.id, data));
}



//export async function remove(req: Request<IdParams>, res: Response) {
  //await customerService.deleteCustomer(req.params.id);
  //res.status(204).end();
//}
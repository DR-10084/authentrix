import { isObjectIdOrHexString } from "mongoose";
import { HttpError } from "../errors/http-error.js";
import { CustomerModel } from "../models/customer.model.js";
import type { CreateCustomerInput, UpdateCustomerInput } from "../validators/customer.schema.js";

function assertValidId(id: string) {
  if (!isObjectIdOrHexString(id)) throw new HttpError(400, "Invalid customer id");
}

export async function createCustomer(data: CreateCustomerInput) {
  return CustomerModel.create(data);
}

export async function listCustomers() {
  return CustomerModel.find().sort({ createdAt: -1 }).limit(50);
}

export async function getCustomer(id: string) {
  assertValidId(id);
  const customer = await CustomerModel.findById(id);
  if (!customer) throw new HttpError(404, "Customer not found");
  return customer;
}

export async function updateCustomer(id: string, data: UpdateCustomerInput) {
  assertValidId(id);
  const customer = await CustomerModel.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!customer) throw new HttpError(404, "Customer not found");
  return customer;



}

export async function deleteCustomer(id: string) {
  // 1. check that the id is valid
  // 2. find AND delete the customer by id, and store the result
  // 3. if nothing was found, throw a 404; otherwise return it

  assertValidId(id);
  const customer = await CustomerModel.findByIdAndDelete(id);
  if (!customer) throw new HttpError(404, "Customer not found");
  return customer;
}



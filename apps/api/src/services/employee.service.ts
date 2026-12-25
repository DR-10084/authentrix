import { isObjectIdOrHexString } from "mongoose";
import { HttpError } from "../errors/http-error.js";
import { EmployeeModel } from "../models/employee.model.js";
import type { CreateEmployeeInput, UpdateEmployeeInput } from "../validators/employee.schema.js";
import { hashPassword } from "../utils/password.js";

function assertValidId(id: string) {
  if (!isObjectIdOrHexString(id)) throw new HttpError(400, "Invalid employee id");
}



export async function createEmployee(data: CreateEmployeeInput) {
  const { password, ...details } = data;
  const passwordHash = await hashPassword(password);
  const created = await EmployeeModel.create({ ...details, passwordHash });
  return EmployeeModel.findById(created._id);
}

export async function listEmployees() {
  return EmployeeModel.find().sort({ createdAt: -1 }).limit(50);
}

export async function getEmployee(id: string) {
  // your turn: 3 lines
  assertValidId(id);
  const employee = await EmployeeModel.findById(id);
  if (!employee) throw new HttpError(404, "Employee not found");
  return employee;
}


export async function updateEmployee(id: string, data: UpdateEmployeeInput) {
  assertValidId(id);
  const employee = await EmployeeModel.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!employee) throw new HttpError(404, "Employee not found");
  return employee;
}

export async function deleteEmployee(id: string) {
  assertValidId(id);
  const employee = await EmployeeModel.findByIdAndDelete(id);
  if (!employee) throw new HttpError(404, "Employee not found");
  return employee;
}
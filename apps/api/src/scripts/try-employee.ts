import { EmployeeModel } from "../models/employee.model.js";

const employee = new EmployeeModel({
  name: "  Test User  ",
  email: "TEST@Example.com",
  role: "boss",
  department: "IT",
});

console.log(employee.name, "|", employee.email, "|", employee.status);

try {
  await employee.validate();
  console.log("Valid");
} catch (error) {
  console.log(error instanceof Error ? error.message : error);
}
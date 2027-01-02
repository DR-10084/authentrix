import mongoose from "mongoose";
import { connectDb } from "../config/db.js";
import { CustomerModel } from "../models/customer.model.js";

await connectDb();
await CustomerModel.init();

const c = await CustomerModel.create({ name: "Asha Rao", email: "ASHA@Example.com " });
console.log(c.toObject());

try {
  await CustomerModel.create({ name: "Duplicate", email: "asha@example.com" });
} catch (e) {
  console.log("duplicate error code:", (e as { code?: number }).code);
}

await CustomerModel.deleteMany({ email: "asha@example.com" });
await mongoose.disconnect();



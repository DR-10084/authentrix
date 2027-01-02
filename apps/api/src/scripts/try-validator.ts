import { createCustomerSchema } from "../validators/customer.schema.js";

const result = createCustomerSchema.safeParse({
  name: "Test User",
  email: { $ne: null },
  isAdmin: true,
});

if (result.success) {
  console.log("Valid:", result.data);
} else {
  console.log(result.error.issues);
}
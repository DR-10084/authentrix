import { hashPassword, verifyPassword } from "../utils/password.js";

const first = await hashPassword("test-password-123");
const second = await hashPassword("test-password-123");

console.log(first);
console.log(second);
console.log(await verifyPassword(first, "test-password-123"));
console.log(await verifyPassword(first, "wrong-password"));
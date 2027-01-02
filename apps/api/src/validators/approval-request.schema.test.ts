import { describe, expect, it } from "vitest";
import { createApprovalRequestSchema } from "./approval-request.schema.js";

const validRequest = {
  operation: "customer.delete",
  targetId: "6b34b48eca6d031b903ecc39",
};

describe("createApprovalRequestSchema", () => {
  it("accepts a correct request", () => {
    expect(createApprovalRequestSchema.safeParse(validRequest).success).toBe(true);
  });

  it("rejects an unknown operation", () => {
    const result = createApprovalRequestSchema.safeParse({
      ...validRequest,
      operation: "customer.export",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a bad target id", () => {
    const result = createApprovalRequestSchema.safeParse({
      ...validRequest,
      targetId: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects extra fields", () => {
    const result = createApprovalRequestSchema.safeParse({
      ...validRequest,
      status: "approved",
    });
    expect(result.success).toBe(false);
  });
});
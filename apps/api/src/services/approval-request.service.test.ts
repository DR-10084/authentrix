import { beforeEach, describe, expect, it, vi } from "vitest";
import { approveApprovalRequest } from "./approval-request.service.js";

const mocks = vi.hoisted(() => ({
  findOneAndUpdate: vi.fn(),
  findById: vi.fn(),
  deleteCustomer: vi.fn(),
  recordAudit: vi.fn(),
}));

vi.mock("../models/approval-request.model.js", () => ({
  ApprovalRequestModel: {
    findOneAndUpdate: mocks.findOneAndUpdate,
    findById: mocks.findById,
  },
}));

vi.mock("./customer.service.js", () => ({
  deleteCustomer: mocks.deleteCustomer,
  getCustomer: vi.fn(),
}));

vi.mock("./audit-log.service.js", () => ({
  recordAudit: mocks.recordAudit,
}));

const requestId = "6b379540fb6f4dcffe22a908";

describe("approveApprovalRequest", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("blocks self-approval", async () => {
    mocks.findOneAndUpdate.mockResolvedValue(null);
    mocks.findById.mockResolvedValue({ requestedBy: "admin-1" });

    await expect(approveApprovalRequest(requestId, "admin-1")).rejects.toThrow(
      "You cannot approve your own request",
    );
    expect(mocks.deleteCustomer).not.toHaveBeenCalled();
  });

  it("does not run a request that is no longer pending", async () => {
    mocks.findOneAndUpdate.mockResolvedValue(null);
    mocks.findById.mockResolvedValue({ requestedBy: "manager-1" });

    await expect(approveApprovalRequest(requestId, "admin-1")).rejects.toThrow(
      "This request is no longer pending",
    );
    expect(mocks.deleteCustomer).not.toHaveBeenCalled();
  });

  it("deletes the customer after a valid approval", async () => {
    const approved = { targetId: "customer-1", status: "approved", save: vi.fn() };
    mocks.findOneAndUpdate.mockResolvedValue(approved);

    await approveApprovalRequest(requestId, "admin-1");

    expect(mocks.deleteCustomer).toHaveBeenCalledWith("customer-1");
    expect(approved.status).toBe("executed");
  });
});
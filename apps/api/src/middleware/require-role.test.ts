import type { Request, Response } from "express";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { recordAudit } from "../services/audit-log.service.js";
import { requireRole } from "./require-role.js";

vi.mock("../services/audit-log.service.js", () => ({
  recordAudit: vi.fn(),
}));

function fakeResponse(role: string) {
  return { locals: { user: { id: "user-1", role } } } as unknown as Response;
}

describe("requireRole", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lets an admin through", async () => {
    const next = vi.fn();

    await requireRole("admin")({method: "GET", originalUrl: "/api/audit-logs"} as Request, fakeResponse("admin"), next);

    expect(next).toHaveBeenCalled();
    expect(recordAudit).not.toHaveBeenCalled();
  });

  it("blocks a manager and logs the denial", async () => {
    const next = vi.fn();

    await expect(
      requireRole("admin")({method: "GET", originalUrl: "/api/audit-logs"} as Request, fakeResponse("manager"), next),
    ).rejects.toThrow("You do not have permission to do this");

    expect(next).not.toHaveBeenCalled();
    expect(recordAudit).toHaveBeenCalledWith({
      actorId: "user-1",
      action: "access.denied",
      result: "denied",
            route: "GET /api/audit-logs",
    });
  });
});
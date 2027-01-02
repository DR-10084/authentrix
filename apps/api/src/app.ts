import express from "express";
import { errorHandler } from "./middleware/error-handler.js";
import { customerRouter } from "./routes/customer.routes.js";
import { employeeRouter } from "./routes/employee.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { approvalRequestRouter } from "./routes/approval-request.routes.js"; //day4
import { authenticate } from "./middleware/authenticate.js";
import { requireRole } from "./middleware/require-role.js";
import { auditLogRouter } from "./routes/audit-log.routes.js";
import { chatRouter } from "./routes/chat.routes.js";

export const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/audit-logs", authenticate, requireRole("admin"), auditLogRouter);
app.use("/api/auth", authRouter);

app.use("/api/customers", authenticate, customerRouter);
app.use("/api/employees", authenticate, requireRole("admin"), employeeRouter);
app.use("/api/approval-requests", authenticate, approvalRequestRouter);
app.use("/api/chat", authenticate, chatRouter);

app.use(errorHandler);
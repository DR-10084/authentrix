import express from "express";
import { errorHandler } from "./middleware/error-handler.js";
import { customerRouter } from "./routes/customer.routes.js";
import { employeeRouter } from "./routes/employee.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { authenticate } from "./middleware/authenticate.js";

export const app = express();
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});


app.use("/api/auth", authRouter);

app.use("/api/customers", authenticate, customerRouter);

app.use("/api/employees", employeeRouter);
app.use(errorHandler);
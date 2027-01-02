import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { apiGet, apiPost } from "./api-client.js";
import * as z from "zod/v4";

const server = new McpServer({ name: "authentrix", version: "0.1.0" });

server.registerTool(
  "ping",
  { description: "Check that the Authentrix MCP server is running" },
  async () => ({
    content: [{ type: "text", text: "pong" }],
  }),
);

server.registerTool(
  "list_customers",
  { description: "List all customers. Read-only." },
  async () => {
    const customers = await apiGet("/api/customers");
    return {
      content: [{ type: "text", text: JSON.stringify(customers, null, 2) }],
    };
  },
);

server.registerTool(
  "get_customer",
  {
    description: "Get one customer by ID. Read-only.",
    inputSchema: z.object({
      id: z.string().regex(/^[a-f0-9]{24}$/i, "Invalid customer ID"),
    }),
  },
  async ({ id }) => {
    const customer = await apiGet(`/api/customers/${id}`);
    return {
      content: [{ type: "text", text: JSON.stringify(customer, null, 2) }],
    };
  },
);

server.registerTool(
  "request_customer_deletion",
  {
    description:
      "Request deletion of a customer. This does NOT delete anything. An admin must approve the request. The response field _id is the approval request ID.",
    inputSchema: z.object({
      id: z
        .string()
        .regex(/^[a-f0-9]{24}$/i, "Invalid customer ID")
        .describe("The customer's ID"),
    }),
  },
  async ({ id }) => {
    const approvalRequest = await apiPost("/api/approval-requests", {
      operation: "customer.delete",
      targetId: id,
    });
    return {
      content: [{ type: "text", text: JSON.stringify(approvalRequest, null, 2) }],
    };
  },
);

server.registerTool(
  "get_approval_request",
  {
    description:
      "Check the status of an approval request. Needs the approval request ID, never a customer ID. If you don't know the approval request ID, ask the user for it. Read-only.",
    inputSchema: z.object({
      id: z
        .string()
        .regex(/^[a-f0-9]{24}$/i, "Invalid approval request ID")
        .describe("The approval request ID (not the customer ID)"),
    }),
  },
  async ({ id }) => {
    const approvalRequest = await apiGet(`/api/approval-requests/${id}`);
    return {
      content: [{ type: "text", text: JSON.stringify(approvalRequest, null, 2) }],
    };
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Authentrix MCP server running on stdio");
}

main().catch((error) => {
  console.error("Failed to start:", error);
  process.exit(1);
});
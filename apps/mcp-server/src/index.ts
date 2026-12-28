import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";
import { apiGet } from "./api-client.js";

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

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Authentrix MCP server running on stdio");
}

main().catch((error) => {
  console.error("Failed to start:", error);
  process.exit(1);
});
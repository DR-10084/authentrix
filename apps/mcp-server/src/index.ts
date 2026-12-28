import { McpServer } from "@modelcontextprotocol/server";
import { StdioServerTransport } from "@modelcontextprotocol/server/stdio";

const server = new McpServer({ name: "authentrix", version: "0.1.0" });

server.registerTool(
  "ping",
  { description: "Check that the Authentrix MCP server is running" },
  async () => ({
    content: [{ type: "text", text: "pong" }],
  }),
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
import { fileURLToPath } from "node:url";
import { GoogleGenAI, type Content } from "@google/genai";
import { Client } from "@modelcontextprotocol/client";
import {
  StdioClientTransport,
  getDefaultEnvironment,
} from "@modelcontextprotocol/client/stdio";
import { env } from "../config/env.js";

const mcpServerFolder = fileURLToPath(
  new URL("../../../mcp-server/", import.meta.url),
);

const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
const maxRounds = 5;

export async function askAssistant(question: string, token: string) {
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: ["--import", "tsx", "src/index.ts"],
    cwd: mcpServerFolder,
    env: { ...getDefaultEnvironment(), AUTHENTRIX_TOKEN: token },
  });

  const client = new Client({ name: "authentrix-chat", version: "1.0.0" });
  const toolsUsed: string[] = [];

  try {
    await client.connect(transport);

    const { tools } = await client.listTools();
    const functionDeclarations = tools.map((tool) => ({
      name: tool.name,
      description: tool.description,
      parametersJsonSchema: tool.inputSchema,
    }));

    const contents: Content[] = [{ role: "user", parts: [{ text: question }] }];

    for (let round = 1; round <= maxRounds; round++) {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents,
        config: { tools: [{ functionDeclarations }] },
      });

      const modelContent = response.candidates?.[0]?.content;

      if (!modelContent) {
        throw new Error("Gemini returned no content");
      }

      contents.push(modelContent);

      const calls = response.functionCalls;

      if (!calls || calls.length === 0) {
        return { answer: response.text ?? "", toolsUsed };
      }

      const resultParts: NonNullable<Content["parts"]> = [];

      for (const call of calls) {
        const name = call.name ?? "";
        toolsUsed.push(name);

        const result = await client.callTool({ name, arguments: call.args });

        resultParts.push({
          functionResponse: {
            id: call.id,
            name,
            response: result.isError
              ? { error: result.content }
              : { output: result.content },
          },
        });
      }

      contents.push({ role: "user", parts: resultParts });
    }

    return { answer: "Stopped: too many tool rounds.", toolsUsed };
  } finally {
    await client.close();
  }
}
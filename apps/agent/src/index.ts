import { fileURLToPath } from "node:url";
import { GoogleGenAI, type Content } from "@google/genai";
import { Client } from "@modelcontextprotocol/client";
import {
  StdioClientTransport,
  getDefaultEnvironment,
} from "@modelcontextprotocol/client/stdio";
import { createInterface } from "node:readline/promises";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing in apps/agent/.env");
}

const token = process.env.AUTHENTRIX_TOKEN;

if (!token) {
  throw new Error("AUTHENTRIX_TOKEN is missing. Set it in this terminal first.");
}

const mcpServerFolder = fileURLToPath(
  new URL("../../mcp-server/", import.meta.url),
);

const transport = new StdioClientTransport({
  command: process.execPath,
  args: ["--import", "tsx", "src/index.ts"],
  cwd: mcpServerFolder,
  env: { ...getDefaultEnvironment(), AUTHENTRIX_TOKEN: token },
});

const client = new Client({ name: "authentrix-agent", version: "1.0.0" });

await client.connect(transport);

const { tools } = await client.listTools();

const functionDeclarations = tools.map((tool) => ({
  name: tool.name,
  description: tool.description,
  parametersJsonSchema: tool.inputSchema,
}));


const ai = new GoogleGenAI({ apiKey });
const contents: Content[] = [];
const maxRounds = 5;

async function askAgent(question: string): Promise<boolean> {
  contents.push({ role: "user", parts: [{ text: question }] });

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
      console.log("Agent:", response.text);
      return true;
    }

    const resultParts: NonNullable<Content["parts"]> = [];

    for (const call of calls) {
      const name = call.name ?? "";
      console.log("Running tool:", name, call.args);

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

  console.log("Agent stopped: too many tool rounds.");
  return false;
}

const rl = createInterface({ input: process.stdin, output: process.stdout });

try {
  console.log('Ask me something. Type "exit" to quit.');

  while (true) {
    const question = (await rl.question("You: ")).trim();

    if (question === "exit") break;
    if (question === "") continue;

    const historyLength = contents.length;

    try {
      const finished = await askAgent(question);
      if (!finished) contents.length = historyLength;
    } catch (error) {
      contents.length = historyLength;
      console.log("Error:", error instanceof Error ? error.message : error);
    }
  }
} finally {
  rl.close();
  await client.close();
}








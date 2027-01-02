import { Router } from "express";
import { z } from "zod";
import { askAssistant } from "../services/chat.service.js";

const chatSchema = z.object({
  question: z.string().trim().min(1).max(1000),
});

export const chatRouter = Router();

chatRouter.post("/", async (req, res) => {
  const { question } = chatSchema.parse(req.body);
  const token = req.headers.authorization!.split(" ")[1]!;

  res.json(await askAssistant(question, token));
});
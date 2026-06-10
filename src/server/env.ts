import "server-only";

import { z } from "zod";
import { configurationError } from "@/server/errors";

const openAiEnvSchema = z.object({
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_TEXT_MODEL: z.string().min(1).default("gpt-5.4-mini"),
  OPENAI_CHAT_MODEL: z.string().min(1).default("gpt-5.4-mini"),
  OPENAI_VISION_MODEL: z.string().min(1).default("gpt-5.4-mini"),
});

export function getOpenAiEnv() {
  const parsed = openAiEnvSchema.safeParse({
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    OPENAI_TEXT_MODEL: process.env.OPENAI_TEXT_MODEL,
    OPENAI_CHAT_MODEL: process.env.OPENAI_CHAT_MODEL,
    OPENAI_VISION_MODEL: process.env.OPENAI_VISION_MODEL,
  });

  if (!parsed.success) {
    throw configurationError("OPENAI_API_KEY is required for this AI request.");
  }

  return parsed.data;
}

export function getDeepgramApiKey() {
  const apiKey = process.env.DEEPGRAM_API_KEY || process.env.DG_API;

  if (!apiKey) {
    throw configurationError("DEEPGRAM_API_KEY or legacy DG_API is required for transcription.");
  }

  return apiKey;
}

export function getReplicateApiToken() {
  return process.env.REPLICATE_API_TOKEN || process.env.REPLICATE || "";
}

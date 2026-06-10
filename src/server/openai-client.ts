import "server-only";

import OpenAI from "openai";
import { getOpenAiEnv } from "@/server/env";

let openAiClient: OpenAI | null = null;

export function getOpenAiClient() {
  const env = getOpenAiEnv();

  openAiClient ??= new OpenAI({
    apiKey: env.OPENAI_API_KEY,
  });

  return openAiClient;
}

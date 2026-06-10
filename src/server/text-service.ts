import "server-only";

import type { AskTextResponse } from "@/lib/contracts";
import { getOpenAiEnv } from "@/server/env";
import { AppError } from "@/server/errors";
import { getOpenAiClient } from "@/server/openai-client";
import { mapOpenAiUsage } from "@/server/usage";

export async function askAboutText({
  question,
  text,
}: {
  question: string;
  text: string;
}): Promise<AskTextResponse> {
  const env = getOpenAiEnv();
  const client = getOpenAiClient();

  const response = await client.responses.create({
    model: env.OPENAI_TEXT_MODEL,
    instructions:
      "Answer questions about the supplied source text. Use only the source text when possible. Be concise, clear, and cite short phrases from the source when useful.",
    input: `Source text:\n${text}\n\nQuestion:\n${question}`,
  });

  const answer = response.output_text?.trim();

  if (!answer) {
    throw new AppError("empty_ai_response", "The text answer was empty.", 502);
  }

  return {
    answer,
    provider: "openai-responses",
    usage: mapOpenAiUsage(response.usage),
  };
}

import type { TokenUsage } from "@/lib/contracts";

export function mapOpenAiUsage(usage: unknown): TokenUsage | undefined {
  if (!usage || typeof usage !== "object") {
    return undefined;
  }

  const maybeUsage = usage as {
    completion_tokens?: number;
    input_tokens?: number;
    output_tokens?: number;
    prompt_tokens?: number;
    total_tokens?: number;
  };

  const inputTokens = maybeUsage.input_tokens ?? maybeUsage.prompt_tokens;
  const outputTokens = maybeUsage.output_tokens ?? maybeUsage.completion_tokens;
  const totalTokens =
    maybeUsage.total_tokens ??
    (typeof inputTokens === "number" && typeof outputTokens === "number"
      ? inputTokens + outputTokens
      : undefined);

  if (!inputTokens && !outputTokens && !totalTokens) {
    return undefined;
  }

  return {
    inputTokens,
    outputTokens,
    totalTokens,
  };
}

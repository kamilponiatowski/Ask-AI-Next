import "server-only";

import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import type { AskTranscriptResponse, ChatTurn } from "@/lib/contracts";
import { getOpenAiEnv } from "@/server/env";
import { AppError } from "@/server/errors";
import { mapOpenAiUsage } from "@/server/usage";

const transcriptSessions = new Map<string, ChatTurn[]>();

function messageContentToText(content: unknown) {
  if (typeof content === "string") {
    return content;
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }

        if (part && typeof part === "object" && "text" in part) {
          return String(part.text);
        }

        return "";
      })
      .join("")
      .trim();
  }

  return "";
}

export async function askAboutTranscriptWithLangChain({
  history,
  question,
  sessionId,
  transcript,
}: {
  history: ChatTurn[];
  question: string;
  sessionId: string;
  transcript: string;
}): Promise<AskTranscriptResponse> {
  const env = getOpenAiEnv();
  const sessionHistory = history.length ? history : transcriptSessions.get(sessionId) ?? [];
  const model = new ChatOpenAI({
    apiKey: env.OPENAI_API_KEY,
    model: env.OPENAI_CHAT_MODEL,
    temperature: 0.2,
  });

  const response = await model.invoke([
    new SystemMessage(
      "Answer questions about the provided English audio transcript. Keep the transcript as the source of truth. If the answer is not supported by the transcript, say so.",
    ),
    new HumanMessage(`Transcript:\n${transcript}`),
    ...sessionHistory.flatMap((turn) => [
      new HumanMessage(turn.question),
      new AIMessage(turn.answer),
    ]),
    new HumanMessage(question),
  ]);

  const answer = messageContentToText(response.content);

  if (!answer) {
    throw new AppError("empty_ai_response", "The transcript answer was empty.", 502);
  }

  transcriptSessions.set(sessionId, [...sessionHistory, { id: sessionId, question, answer }].slice(-8));

  return {
    answer,
    provider: "langchain-openai",
    usage: mapOpenAiUsage((response as { usage_metadata?: unknown }).usage_metadata),
  };
}

export function clearTranscriptSession(sessionId: string) {
  transcriptSessions.delete(sessionId);
}

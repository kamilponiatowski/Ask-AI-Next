import { z } from "zod";

export const ChatTurnSchema = z.object({
  id: z.string().optional(),
  question: z.string().min(1),
  answer: z.string().min(1),
  provider: z.string().optional(),
  usage: z
    .object({
      inputTokens: z.number().optional(),
      outputTokens: z.number().optional(),
      totalTokens: z.number().optional(),
    })
    .optional(),
});

export const AskTextSchema = z.object({
  question: z.string().trim().min(1).max(1_000),
  text: z.string().trim().min(1).max(80_000),
});

export const AskTranscriptSchema = z.object({
  history: z.array(ChatTurnSchema).max(12).optional().default([]),
  question: z.string().trim().min(1).max(1_000),
  sessionId: z.string().trim().min(1).max(120),
  transcript: z.string().trim().min(1).max(80_000),
});

export const AskImageJsonSchema = z.object({
  history: z.array(ChatTurnSchema).max(12).optional().default([]),
  imageUrl: z.string().trim().url().max(4_000),
  question: z.string().trim().min(1).max(1_000),
  sessionId: z.string().trim().min(1).max(120),
});

export const AskImageFormSchema = z.object({
  history: z.array(ChatTurnSchema).max(12).optional().default([]),
  question: z.string().trim().min(1).max(1_000),
  sessionId: z.string().trim().min(1).max(120),
});

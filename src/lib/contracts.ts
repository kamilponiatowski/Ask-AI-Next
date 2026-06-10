export type TokenUsage = {
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
};

export type ChatTurn = {
  id?: string;
  question: string;
  answer: string;
  provider?: string;
  usage?: TokenUsage;
};

export type ApiErrorResponse = {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
};

export type AskTextRequest = {
  question: string;
  text: string;
};

export type AskTextResponse = {
  answer: string;
  provider: "openai-responses";
  usage?: TokenUsage;
};

export type TranscriptionResponse = {
  confidence?: number;
  language: "en";
  provider: "deepgram";
  transcript: string;
};

export type AskTranscriptRequest = {
  history?: ChatTurn[];
  question: string;
  sessionId: string;
  transcript: string;
};

export type AskTranscriptResponse = {
  answer: string;
  provider: "langchain-openai";
  usage?: TokenUsage;
};

export type AskImageRequest = {
  history?: ChatTurn[];
  imageUrl?: string;
  question: string;
  sessionId: string;
};

export type AskImageResponse = {
  answer: string;
  provider: "replicate-minigpt" | "openai-vision";
  usage?: TokenUsage;
};

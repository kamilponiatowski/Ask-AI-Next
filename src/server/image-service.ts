import "server-only";

import Replicate from "replicate";
import type { AskImageResponse, ChatTurn } from "@/lib/contracts";
import { getOpenAiEnv, getReplicateApiToken } from "@/server/env";
import { AppError, badRequest } from "@/server/errors";
import { getOpenAiClient } from "@/server/openai-client";
import { mapOpenAiUsage } from "@/server/usage";

const MINI_GPT_MODEL =
  "daanelson/minigpt-4:e447a8583cffd86ce3b93f9c2cd24f2eae603d99ace6afa94b33a08e94a3cd06";
const MAX_IMAGE_FILE_SIZE = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(["image/gif", "image/jpeg", "image/png", "image/webp"]);
const imageSessions = new Map<string, ChatTurn[]>();

function normalizeReplicateOutput(output: unknown) {
  if (Array.isArray(output)) {
    return output.join("").trim();
  }

  if (typeof output === "string") {
    return output.trim();
  }

  return JSON.stringify(output);
}

function buildImagePrompt(question: string, history: ChatTurn[]) {
  if (!history.length) {
    return question;
  }

  const priorTurns = history
    .slice(-6)
    .map((turn, index) => `Q${index + 1}: ${turn.question}\nA${index + 1}: ${turn.answer}`)
    .join("\n\n");

  return `Previous discussion about this image:\n${priorTurns}\n\nNew question:\n${question}`;
}

async function imageFileToDataUrl(file: File) {
  if (!file.size) {
    throw badRequest("The uploaded image file is empty.");
  }

  if (file.size > MAX_IMAGE_FILE_SIZE) {
    throw badRequest("Image files are limited to 8 MB in this app.");
  }

  if (file.type && !ALLOWED_IMAGE_TYPES.has(file.type)) {
    throw badRequest("Upload a JPG, PNG, GIF, or WebP image.");
  }

  const base64Image = Buffer.from(await file.arrayBuffer()).toString("base64");
  return `data:${file.type || "image/png"};base64,${base64Image}`;
}

async function askImageWithReplicate({
  history,
  imageSource,
  question,
}: {
  history: ChatTurn[];
  imageSource: string;
  question: string;
}): Promise<AskImageResponse | null> {
  const apiToken = getReplicateApiToken();

  if (!apiToken) {
    return null;
  }

  let output: unknown;

  try {
    const replicate = new Replicate({ auth: apiToken });
    output = await replicate.run(MINI_GPT_MODEL, {
      input: {
        image: imageSource,
        prompt: buildImagePrompt(question, history),
      },
    });
  } catch (error) {
    console.warn("Replicate image provider failed; falling back to OpenAI vision.", {
      message: error instanceof Error ? error.message : "Unknown Replicate error",
      name: error instanceof Error ? error.name : typeof error,
    });

    return null;
  }

  const answer = normalizeReplicateOutput(output);

  if (!answer) {
    throw new AppError("empty_ai_response", "The image answer was empty.", 502);
  }

  return {
    answer,
    provider: "replicate-minigpt" as const,
  };
}

async function askImageWithOpenAi({
  history,
  imageSource,
  question,
}: {
  history: ChatTurn[];
  imageSource: string;
  question: string;
}): Promise<AskImageResponse> {
  const env = getOpenAiEnv();
  const client = getOpenAiClient();
  let response;

  try {
    response = await client.responses.create({
      model: env.OPENAI_VISION_MODEL,
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: buildImagePrompt(question, history),
            },
            {
              type: "input_image",
              detail: "auto",
              image_url: imageSource,
            },
          ],
        },
      ],
    });
  } catch (error) {
    const providerMessage = error instanceof Error ? error.message : "";
    const message = providerMessage.includes("downloading file")
      ? "The image URL could not be downloaded by the vision provider. Try a direct JPG, PNG, GIF, or WebP URL, or upload the image file instead."
      : providerMessage.includes("valid image")
        ? "The uploaded image could not be read. Try a JPG, PNG, GIF, or WebP file."
        : "The image analysis provider could not complete the request.";

    throw new AppError(
      "vision_provider_error",
      message,
      502,
      providerMessage ? { providerMessage } : undefined,
    );
  }

  const answer = response.output_text?.trim();

  if (!answer) {
    throw new AppError("empty_ai_response", "The image answer was empty.", 502);
  }

  return {
    answer,
    provider: "openai-vision",
    usage: mapOpenAiUsage(response.usage),
  };
}

export async function askAboutImage({
  history,
  imageFile,
  imageUrl,
  question,
  sessionId,
}: {
  history: ChatTurn[];
  imageFile?: File;
  imageUrl?: string;
  question: string;
  sessionId: string;
}): Promise<AskImageResponse> {
  const imageSource = imageFile ? await imageFileToDataUrl(imageFile) : imageUrl;

  if (!imageSource) {
    throw badRequest("Add an image URL or upload an image file.");
  }

  const sessionHistory = history.length ? history : imageSessions.get(sessionId) ?? [];
  const replicateAnswer = await askImageWithReplicate({
    history: sessionHistory,
    imageSource,
    question,
  });
  const response =
    replicateAnswer ??
    (await askImageWithOpenAi({
      history: sessionHistory,
      imageSource,
      question,
    }));

  imageSessions.set(
    sessionId,
    [
      ...sessionHistory,
      {
        id: sessionId,
        answer: response.answer,
        provider: response.provider,
        question,
        usage: response.usage,
      },
    ].slice(-8),
  );

  return response;
}

export function clearImageSession(sessionId: string) {
  imageSessions.delete(sessionId);
}

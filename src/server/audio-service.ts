import "server-only";

import { createClient } from "@deepgram/sdk";
import type { TranscriptionResponse } from "@/lib/contracts";
import { extractDeepgramTranscript, isSupportedAudioUpload } from "@/server/audio-helpers";
import { AppError, badRequest } from "@/server/errors";
import { getDeepgramApiKey } from "@/server/env";

const MAX_AUDIO_FILE_SIZE = 25 * 1024 * 1024;

export async function transcribeEnglishAudio(file: File): Promise<TranscriptionResponse> {
  if (!file.size) {
    throw badRequest("The uploaded audio file is empty.");
  }

  if (file.size > MAX_AUDIO_FILE_SIZE) {
    throw badRequest("Audio files are limited to 25 MB in this app.");
  }

  if (!isSupportedAudioUpload(file)) {
    throw badRequest("Upload an audio file in a supported browser format.");
  }

  const deepgram = createClient(getDeepgramApiKey());
  const audioBuffer = Buffer.from(await file.arrayBuffer());
  const deepgramResponse = await deepgram.listen.prerecorded.transcribeFile(audioBuffer, {
    language: "en",
    model: "nova-3-general",
    punctuate: true,
    smart_format: true,
  });

  if (deepgramResponse.error) {
    throw new AppError(
      "transcription_provider_error",
      "Deepgram could not transcribe this audio file.",
      502,
    );
  }

  const result = "result" in deepgramResponse ? deepgramResponse.result : deepgramResponse;
  const { confidence, transcript } = extractDeepgramTranscript(result ?? {});

  if (!transcript) {
    throw new AppError(
      "empty_transcript",
      "No English speech could be detected in this audio file.",
      422,
    );
  }

  return {
    confidence,
    language: "en",
    provider: "deepgram",
    transcript,
  };
}

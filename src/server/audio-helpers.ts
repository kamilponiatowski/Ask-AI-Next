const ALLOWED_AUDIO_TYPES = new Set([
  "audio/aac",
  "audio/aiff",
  "audio/amr",
  "audio/basic",
  "audio/flac",
  "audio/m4a",
  "audio/mp3",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/opus",
  "audio/vnd.wave",
  "audio/wav",
  "audio/wave",
  "audio/webm",
  "audio/x-aac",
  "audio/x-aiff",
  "audio/x-flac",
  "audio/x-m4a",
  "audio/x-mpeg",
  "audio/x-ms-wma",
  "audio/x-wav",
  "video/3gpp",
  "video/quicktime",
  "video/mp4",
  "video/webm",
]);
const ALLOWED_AUDIO_EXTENSIONS = new Set([
  "3gp",
  "3gpp",
  "aac",
  "aif",
  "aiff",
  "amr",
  "flac",
  "m4a",
  "m4b",
  "mp3",
  "mp4",
  "mpeg",
  "mpga",
  "oga",
  "ogg",
  "opus",
  "wav",
  "wave",
  "webm",
  "wma",
]);

function getFileExtension(fileName: string) {
  return fileName.split(".").pop()?.toLowerCase() ?? "";
}

export function isSupportedAudioUpload(file: File) {
  const mediaType = file.type.toLowerCase();
  const extension = getFileExtension(file.name);

  if (mediaType.startsWith("audio/") || ALLOWED_AUDIO_TYPES.has(mediaType)) {
    return true;
  }

  return Boolean(extension && ALLOWED_AUDIO_EXTENSIONS.has(extension));
}

type DeepgramAlternative = {
  confidence?: number;
  paragraphs?: {
    transcript?: string;
  };
  transcript?: string;
};

export type DeepgramTranscriptResult = {
  results?: {
    channels?: Array<{
      alternatives?: DeepgramAlternative[];
    }>;
    utterances?: Array<{
      transcript?: string;
    }>;
  };
};

function normalizeTranscript(transcriptParts: Array<string | undefined>) {
  return transcriptParts
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join("\n\n")
    .trim();
}

export function extractDeepgramTranscript(result: DeepgramTranscriptResult) {
  const alternatives =
    result.results?.channels?.flatMap((channel) => channel.alternatives ?? []) ?? [];
  const transcript =
    normalizeTranscript(alternatives.map((alternative) => alternative.transcript)) ||
    normalizeTranscript(alternatives.map((alternative) => alternative.paragraphs?.transcript)) ||
    normalizeTranscript(result.results?.utterances?.map((utterance) => utterance.transcript) ?? []);

  return {
    confidence: alternatives.find((alternative) => typeof alternative.confidence === "number")
      ?.confidence,
    transcript,
  };
}

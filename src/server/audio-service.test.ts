import { describe, expect, it } from "vitest";
import { extractDeepgramTranscript, isSupportedAudioUpload } from "@/server/audio-helpers";

function audioFile(name: string, type: string) {
  return new File(["audio"], name, { type });
}

describe("audio upload validation", () => {
  it("accepts browser audio MIME variants", () => {
    expect(isSupportedAudioUpload(audioFile("recording.m4a", "audio/x-m4a"))).toBe(true);
    expect(isSupportedAudioUpload(audioFile("speech.wav", "audio/wave"))).toBe(true);
    expect(isSupportedAudioUpload(audioFile("speech.webm", "audio/webm;codecs=opus"))).toBe(
      true,
    );
  });

  it("accepts known audio extensions when the browser sends an unknown MIME type", () => {
    expect(isSupportedAudioUpload(audioFile("meeting.mp3", "application/octet-stream"))).toBe(
      true,
    );
    expect(isSupportedAudioUpload(audioFile("voice.m4a", ""))).toBe(true);
  });

  it("rejects unknown binary files without an audio extension", () => {
    expect(isSupportedAudioUpload(audioFile("archive.bin", "application/octet-stream"))).toBe(
      false,
    );
  });
});

describe("Deepgram transcript extraction", () => {
  it("reads the primary channel alternative transcript", () => {
    expect(
      extractDeepgramTranscript({
        results: {
          channels: [
            {
              alternatives: [{ confidence: 0.92, transcript: "Hello from the channel." }],
            },
          ],
        },
      }),
    ).toEqual({
      confidence: 0.92,
      transcript: "Hello from the channel.",
    });
  });

  it("falls back to paragraph transcripts", () => {
    expect(
      extractDeepgramTranscript({
        results: {
          channels: [
            {
              alternatives: [
                {
                  confidence: 0.81,
                  paragraphs: { transcript: "Hello from paragraphs." },
                  transcript: "",
                },
              ],
            },
          ],
        },
      }).transcript,
    ).toBe("Hello from paragraphs.");
  });

  it("falls back to utterances", () => {
    expect(
      extractDeepgramTranscript({
        results: {
          utterances: [{ transcript: "First sentence." }, { transcript: "Second sentence." }],
        },
      }).transcript,
    ).toBe("First sentence.\n\nSecond sentence.");
  });
});

import { describe, expect, it } from "vitest";
import { AskImageJsonSchema, AskTranscriptSchema } from "@/server/schemas";

describe("request schemas", () => {
  it("keeps transcript questions in a typed contract", () => {
    const payload = AskTranscriptSchema.parse({
      question: "What is the speaker deciding?",
      sessionId: "audio-test",
      transcript: "The speaker is deciding whether to continue.",
    });

    expect(payload.history).toEqual([]);
    expect(payload.question).toBe("What is the speaker deciding?");
  });

  it("requires a valid image URL for JSON image requests", () => {
    expect(() =>
      AskImageJsonSchema.parse({
        imageUrl: "not-a-url",
        question: "What is visible?",
        sessionId: "image-test",
      }),
    ).toThrow();
  });
});

import { NextResponse } from "next/server";
import { toErrorResponse } from "@/server/errors";
import { askAboutTranscriptWithLangChain } from "@/server/langchain-service";
import { AskTranscriptSchema } from "@/server/schemas";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = AskTranscriptSchema.parse(await request.json());
    const response = await askAboutTranscriptWithLangChain(payload);

    return NextResponse.json(response);
  } catch (error) {
    return toErrorResponse(error);
  }
}

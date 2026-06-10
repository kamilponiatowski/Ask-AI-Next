import { NextResponse } from "next/server";
import { toErrorResponse } from "@/server/errors";
import { clearImageSession } from "@/server/image-service";
import { clearTranscriptSession } from "@/server/langchain-service";

export const runtime = "nodejs";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ sessionId: string }> },
) {
  try {
    const { sessionId } = await params;

    clearTranscriptSession(sessionId);
    clearImageSession(sessionId);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return toErrorResponse(error);
  }
}

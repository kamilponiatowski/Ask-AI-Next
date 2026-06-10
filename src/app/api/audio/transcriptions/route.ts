import { NextResponse } from "next/server";
import { transcribeEnglishAudio } from "@/server/audio-service";
import { badRequest, toErrorResponse } from "@/server/errors";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw badRequest("No audio file was uploaded.");
    }

    const response = await transcribeEnglishAudio(file);

    return NextResponse.json(response);
  } catch (error) {
    return toErrorResponse(error);
  }
}

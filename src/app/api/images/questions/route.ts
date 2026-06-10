import { NextResponse } from "next/server";
import { askAboutImage } from "@/server/image-service";
import { toErrorResponse } from "@/server/errors";
import { AskImageFormSchema, AskImageJsonSchema } from "@/server/schemas";

export const runtime = "nodejs";

function parseHistory(history: FormDataEntryValue | null) {
  if (typeof history !== "string" || !history) {
    return [];
  }

  return JSON.parse(history);
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const imageFile = formData.get("image");
      const payload = AskImageFormSchema.parse({
        history: parseHistory(formData.get("history")),
        question: formData.get("question"),
        sessionId: formData.get("sessionId"),
      });
      const response = await askAboutImage({
        ...payload,
        imageFile: imageFile instanceof File ? imageFile : undefined,
      });

      return NextResponse.json(response);
    }

    const payload = AskImageJsonSchema.parse(await request.json());
    const response = await askAboutImage(payload);

    return NextResponse.json(response);
  } catch (error) {
    return toErrorResponse(error);
  }
}

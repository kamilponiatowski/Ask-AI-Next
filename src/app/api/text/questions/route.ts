import { NextResponse } from "next/server";
import { toErrorResponse } from "@/server/errors";
import { AskTextSchema } from "@/server/schemas";
import { askAboutText } from "@/server/text-service";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = AskTextSchema.parse(await request.json());
    const response = await askAboutText(payload);

    return NextResponse.json(response);
  } catch (error) {
    return toErrorResponse(error);
  }
}

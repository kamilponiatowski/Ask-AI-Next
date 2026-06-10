import { NextResponse } from "next/server";
import { ZodError } from "zod";
import type { ApiErrorResponse } from "@/lib/contracts";

export class AppError extends Error {
  readonly code: string;
  readonly details?: unknown;
  readonly status: number;

  constructor(code: string, message: string, status = 500, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function configurationError(message: string) {
  return new AppError("missing_configuration", message, 503);
}

export function badRequest(message: string, details?: unknown) {
  return new AppError("bad_request", message, 400, details);
}

function getSafeErrorLog(error: unknown) {
  if (error instanceof Error) {
    return {
      message: error.message,
      name: error.name,
      stack: error.stack,
    };
  }

  return {
    message: "Unknown non-error value",
    type: typeof error,
  };
}

export function toErrorResponse(error: unknown) {
  if (error instanceof AppError) {
    return NextResponse.json<ApiErrorResponse>(
      {
        error: {
          code: error.code,
          message: error.message,
          details: error.details,
        },
      },
      { status: error.status },
    );
  }

  if (error instanceof ZodError) {
    return NextResponse.json<ApiErrorResponse>(
      {
        error: {
          code: "validation_error",
          message: "The request payload is invalid.",
          details: error.flatten(),
        },
      },
      { status: 400 },
    );
  }

  console.error("Unhandled API error", getSafeErrorLog(error));

  return NextResponse.json<ApiErrorResponse>(
    {
      error: {
        code: "internal_error",
        message: "The request could not be completed.",
      },
    },
    { status: 500 },
  );
}

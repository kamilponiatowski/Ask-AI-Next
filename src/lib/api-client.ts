import type { ApiErrorResponse } from "@/lib/contracts";

type RequestOptions = RequestInit & {
  parseJson?: boolean;
};

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details?: unknown;

  constructor(response: ApiErrorResponse, status: number) {
    super(response.error.message);
    this.name = "ApiClientError";
    this.code = response.error.code;
    this.status = status;
    this.details = response.error.details;
  }
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(path, {
    ...options,
    headers:
      options.body instanceof FormData
        ? options.headers
        : {
            "Content-Type": "application/json",
            ...options.headers,
          },
  });

  const contentType = response.headers.get("content-type") ?? "";
  const hasJson = contentType.includes("application/json");
  const data = hasJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiClientError(
      (data as ApiErrorResponse | null) ?? {
        error: {
          code: "unknown_error",
          message: "The request failed.",
        },
      },
      response.status,
    );
  }

  return data as T;
}

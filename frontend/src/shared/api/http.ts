import { API_URL } from "@/shared/config/env";
import { ApiError, NETWORK_ERROR_CODE, UNKNOWN_ERROR_CODE } from "./api-error";
import type { ApiErrorDetail, AuthHandlers, RequestOptions } from "./types/type";

let authHandlers: AuthHandlers | null = null;

export function configureAuth(handlers: AuthHandlers) {
  authHandlers = handlers;
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { auth: useAuth = true, ...init } = options;
  const token = useAuth ? (authHandlers?.getAccessToken() ?? null) : null;
  const response = await send(path, init, token);

  if (response.status === 401 && useAuth && authHandlers) {
    const freshToken = await authHandlers.refreshAccessToken();
    if (freshToken) {
      return parse<T>(await send(path, init, freshToken));
    }
  }

  return parse<T>(response);
}

export async function requestBlob(
  path: string,
  options: RequestOptions = {},
): Promise<Blob> {
  const { auth: useAuth = true, ...init } = options;
  const token = useAuth ? (authHandlers?.getAccessToken() ?? null) : null;
  const response = await send(path, init, token);

  if (response.status === 401 && useAuth && authHandlers) {
    const freshToken = await authHandlers.refreshAccessToken();
    if (freshToken) {
      return parseBlob(await send(path, init, freshToken));
    }
  }

  return parseBlob(response);
}

async function send(
  path: string,
  { body, headers, ...init }: Omit<RequestOptions, "auth">,
  token: string | null,
): Promise<Response> {
  const requestHeaders = new Headers(headers);
  const isFormData = body instanceof FormData;

  if (body !== undefined && !isFormData) {
    requestHeaders.set("Content-Type", "application/json");
  }
  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  try {
    return await fetch(`${API_URL}${path}`, {
      ...init,
      headers: requestHeaders,
      credentials: "include",
      body:
        body === undefined
          ? undefined
          : isFormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, NETWORK_ERROR_CODE, "Network error");
  }
}

async function parse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw toApiError(response, data);
  }

  return data as T;
}

async function parseBlob(response: Response): Promise<Blob> {
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null);
    throw toApiError(response, data);
  }

  return response.blob();
}

function toApiError(response: Response, data: unknown): ApiError {
  const body =
    typeof data === "object" && data !== null
      ? (data as Record<string, unknown>)
      : {};

  return new ApiError(
    response.status,
    typeof body.code === "string" ? body.code : UNKNOWN_ERROR_CODE,
    typeof body.message === "string" ? body.message : response.statusText,
    Array.isArray(body.details) ? (body.details as ApiErrorDetail[]) : [],
  );
}

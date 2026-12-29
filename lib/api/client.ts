import "server-only"

import { z } from "zod"

import { getConfig } from "@/lib/config"
import { getAccessToken } from "@/lib/session"
import { errorResponseSchema } from "@/lib/api/response-schemas"

// Longer than zeddius-api's 10s Resend timeout, since register and resend wait on the email send.
const REQUEST_TIMEOUT_MS = 20_000

export type ApiFailure =
  | {
      kind: "api"
      status: number
      code: string
      message: string
      // From Retry-After, which zeddius-api sends with a 429.
      retryAfterSeconds?: number
    }
  | { kind: "network"; message: string }

// Refresh lives in proxy.ts (cookies can't be set during render); callers just redirect to /login.
export type SessionExpired = { kind: "session-expired" }

export type ApiResult<T, F = ApiFailure> =
  { ok: true; data: T } | { ok: false; failure: F }

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE"

type JsonValue =
  string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue }

type Options<S extends z.ZodType> = {
  body?: JsonValue
  responseSchema: S
  // The browser's, for calls that issue tokens: the API labels each session with it.
  userAgent?: string | null
}

const sessionExpired: ApiResult<never, SessionExpired> = {
  ok: false,
  failure: { kind: "session-expired" },
}

async function request<S extends z.ZodType>(
  method: HttpMethod,
  path: string,
  { body, responseSchema, userAgent }: Options<S>,
  token?: string
): Promise<ApiResult<z.infer<S>>> {
  const url = `${getConfig().apiUrl}/v1${path}`

  const headers = new Headers()
  if (token) headers.set("Authorization", `Bearer ${token}`)
  if (userAgent) headers.set("User-Agent", userAgent)

  let serializedBody: string | undefined
  if (body !== undefined) {
    headers.set("Content-Type", "application/json")
    serializedBody = JSON.stringify(body)
  }

  let res: Response
  try {
    res = await fetch(url, {
      method,
      headers,
      body: serializedBody,
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
  } catch (error) {
    console.error(`[api] ${method} ${path} network error`, error)
    return {
      ok: false,
      failure: {
        kind: "network",
        message: "Couldn't reach Zeddius. Check your connection and try again.",
      },
    }
  }

  if (res.ok) {
    // A 204 parses as undefined, so only schemas that accept undefined (z.void(), .optional()) match it.
    const parsed = responseSchema.safeParse(
      res.status === 204 ? undefined : await res.json()
    )
    if (!parsed.success) {
      throw new Error(
        `Unexpected response from ${method} ${path}:\n${z.prettifyError(parsed.error)}`
      )
    }
    return { ok: true, data: parsed.data }
  }

  // Only infrastructure in front of the API (e.g. Cloud Run) answers outside the ErrorResponse shape.
  const parsed = errorResponseSchema.safeParse(
    await res.json().catch(() => null)
  )
  // Number(null) is 0, so a missing header has to be checked first.
  const retryAfter = res.headers.get("Retry-After")
  const failure: ApiFailure = {
    kind: "api",
    status: res.status,
    code: parsed.success ? parsed.data.error.code : "UNKNOWN",
    message: parsed.success
      ? parsed.data.error.message
      : res.statusText || "Request failed",
    retryAfterSeconds: retryAfter === null ? undefined : Number(retryAfter),
  }
  return { ok: false, failure }
}

/**
 * Request without a token.
 *
 * @returns
 * - `{ ok: true, data }` — 2xx, `data` parsed with `responseSchema`
 * - `{ ok: false, failure: { kind: "api", status, code, message } }` — non-2xx; a 401 stays an api failure (e.g. bad credentials)
 * - `{ ok: false, failure: { kind: "network", message } }` — no response (connection failure or timeout)
 * @throws if a 2xx body doesn't match `responseSchema`
 */
export function unauthedRequest<S extends z.ZodType>(
  method: HttpMethod,
  path: string,
  options: Options<S>
): Promise<ApiResult<z.infer<S>>> {
  return request(method, path, options)
}

/**
 * Request with the access-token cookie.
 *
 * @returns
 * - `{ ok: true, data }` — 2xx, `data` parsed with `responseSchema`
 * - `{ ok: false, failure: { kind: "session-expired" } }` — no token, or the API answered 401
 * - `{ ok: false, failure: { kind: "api", status, code, message } }` — any other non-2xx (403 unverified email stays here)
 * - `{ ok: false, failure: { kind: "network", message } }` — no response (connection failure or timeout)
 * @throws if a 2xx body doesn't match `responseSchema`
 */
export async function authedRequest<S extends z.ZodType>(
  method: HttpMethod,
  path: string,
  options: Options<S>
): Promise<ApiResult<z.infer<S>, ApiFailure | SessionExpired>> {
  const token = await getAccessToken()
  if (!token) return sessionExpired

  const result = await request(method, path, options, token)
  if (
    !result.ok &&
    result.failure.kind === "api" &&
    result.failure.status === 401
  ) {
    return sessionExpired
  }
  return result
}

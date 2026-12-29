import "server-only"

import { redirect } from "next/navigation"

import type { ApiFailure, ApiResult, SessionExpired } from "@/lib/api/client"
import { hasSession } from "@/lib/session"

// For guest-only pages.
export async function redirectIfSignedIn() {
  if (await hasSession()) redirect("/overview")
}

// Wraps any authedRequest result, leaving only success or an ordinary API failure.
export function redirectIfSessionExpired<T>(
  result: ApiResult<T, ApiFailure | SessionExpired>
): ApiResult<T> {
  if (result.ok) return result
  // /session-expired clears the cookies first; going straight to /login would bounce back.
  if (result.failure.kind === "session-expired") redirect("/session-expired")
  return { ok: false, failure: result.failure }
}

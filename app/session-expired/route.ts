import { redirect } from "next/navigation"

import { clearSession } from "@/lib/session"

/**
 * Allowed: anyone.
 * Clears the session cookies without checking them, then redirects to /login
 * (pages can't clear cookies, and /login would bounce a session back).
 */
export async function GET(request: Request) {
  // Nobody asked to visit: browser preloads send sec-purpose, Next's router the others.
  if (
    request.headers.has("sec-purpose") ||
    request.headers.has("next-router-prefetch") ||
    request.headers.get("purpose") === "prefetch"
  ) {
    return new Response(null, { status: 204 })
  }

  await clearSession()
  redirect("/login")
}

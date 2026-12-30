import { NextResponse, type NextRequest } from "next/server"

import { unauthedRequest } from "@/lib/api/client"
import { tokenResponseSchema } from "@/lib/api/response-schemas"
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  accessCookieOptions,
  cookieToDelete,
  refreshCookieOptions,
} from "@/lib/session"

const UNAVAILABLE_MESSAGE = "Couldn't reach Zeddius. Try again in a moment."

// The only place tokens are refreshed: refresh rotates the pair, so concurrent refreshes
// would invalidate each other, and cookies can only be set before render.
export async function proxy(request: NextRequest) {
  // Only reachable through the rewrite below, which doesn't run the proxy again.
  if (request.nextUrl.pathname === "/unavailable") {
    return NextResponse.redirect(new URL("/", request.url))
  }

  const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value
  if (!refreshToken || request.cookies.has(ACCESS_COOKIE)) {
    return NextResponse.next()
  }

  const result = await unauthedRequest("POST", "/auth/refresh", {
    body: { refresh_token: refreshToken },
    responseSchema: tokenResponseSchema,
    userAgent: request.headers.get("user-agent"),
  })

  if (result.ok) {
    const auth = result.data
    // Updating the request too lets this render see the new tokens.
    request.cookies.set(ACCESS_COOKIE, auth.access_token)
    request.cookies.set(REFRESH_COOKIE, auth.refresh_token)
    const response = NextResponse.next({ request })
    response.cookies.set(
      ACCESS_COOKIE,
      auth.access_token,
      accessCookieOptions(auth.expires_in)
    )
    response.cookies.set(
      REFRESH_COOKIE,
      auth.refresh_token,
      refreshCookieOptions(auth.refresh_expires_in)
    )
    return response
  }

  // Only a rejected token ends the session.
  if (result.failure.kind === "api" && result.failure.status === 401) {
    request.cookies.delete(REFRESH_COOKIE)
    const response = NextResponse.next({ request })
    response.cookies.delete(cookieToDelete(REFRESH_COOKIE))
    return response
  }

  // Route handlers under /api answer for themselves.
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.next()
  }
  return unavailable(request)
}

// Rendering without an access token would end the session, so stop here and keep the refresh token.
function unavailable(request: NextRequest) {
  // A rewrite could still run a Server Action, so answer it directly.
  if (request.headers.has("next-action")) {
    return new NextResponse(UNAVAILABLE_MESSAGE, {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    })
  }
  return NextResponse.rewrite(new URL("/unavailable", request.url), {
    status: 503,
  })
}

// Prefetches are excluded here because Next hides its prefetch header from the proxy itself.
export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
}

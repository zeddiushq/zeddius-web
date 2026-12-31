import "server-only"

import { cookies } from "next/headers"

import type { TokenResponse } from "@/lib/api/response-schemas"

const isProduction = process.env.NODE_ENV === "production"

// __Host- stops sibling subdomains planting these; it requires Secure, so dev over http goes without.
const TOKEN_COOKIE_PREFIX = isProduction ? "__Host-" : ""
export const ACCESS_COOKIE = `${TOKEN_COOKIE_PREFIX}zeddius_access_token`
export const REFRESH_COOKIE = `${TOKEN_COOKIE_PREFIX}zeddius_refresh_token`
const VERIFICATION_SENT_COOKIE = "zeddius_verification_sent_at"

export const RESEND_COOLDOWN_SECONDS = 30
// Matches zeddius-api's verification link TTL.
const VERIFICATION_LINK_LIFETIME_SECONDS = 30 * 60

// Expires the cookie before the API rejects the token, so the proxy refreshes instead of forwarding a 401.
const ACCESS_COOKIE_LIFETIME_FRACTION = 0.9

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  }
}

export function accessCookieOptions(expiresIn: number) {
  return cookieOptions(Math.floor(expiresIn * ACCESS_COOKIE_LIFETIME_FRACTION))
}

export function refreshCookieOptions(refreshExpiresIn: number) {
  return cookieOptions(refreshExpiresIn)
}

// delete(name) alone omits Secure, so the browser would ignore it for a __Host- cookie.
export function cookieToDelete(name: string) {
  return { name, secure: isProduction }
}

export async function getAccessToken(): Promise<string | undefined> {
  return (await cookies()).get(ACCESS_COOKIE)?.value
}

export async function getRefreshToken(): Promise<string | undefined> {
  return (await cookies()).get(REFRESH_COOKIE)?.value
}

export async function hasSession(): Promise<boolean> {
  return Boolean((await getAccessToken()) || (await getRefreshToken()))
}

// Next forbids setting cookies during render; call from a Server Action or Route Handler.
export async function setSession(auth: TokenResponse): Promise<void> {
  const store = await cookies()
  store.set(
    ACCESS_COOKIE,
    auth.access_token,
    accessCookieOptions(auth.expires_in)
  )
  store.set(
    REFRESH_COOKIE,
    auth.refresh_token,
    refreshCookieOptions(auth.refresh_expires_in)
  )
}

export async function markVerificationSent(): Promise<void> {
  const store = await cookies()
  store.set(
    VERIFICATION_SENT_COOKIE,
    String(Date.now()),
    cookieOptions(VERIFICATION_LINK_LIFETIME_SECONDS)
  )
}

// True while a link sent from this browser should still work.
export async function hasLiveVerificationLink(): Promise<boolean> {
  return (await cookies()).has(VERIFICATION_SENT_COOKIE)
}

export async function getResendCooldownSeconds(): Promise<number> {
  const sentAt = (await cookies()).get(VERIFICATION_SENT_COOKIE)?.value
  if (!sentAt) return 0
  const elapsed = (Date.now() - Number(sentAt)) / 1000
  return Math.max(0, Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed))
}

export async function clearSession(): Promise<void> {
  const store = await cookies()
  store.delete(cookieToDelete(ACCESS_COOKIE))
  store.delete(cookieToDelete(REFRESH_COOKIE))
  store.delete(VERIFICATION_SENT_COOKIE)
}

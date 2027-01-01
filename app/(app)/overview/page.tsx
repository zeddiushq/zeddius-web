import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { authedRequest } from "@/lib/api/client"
import { userResponseSchema } from "@/lib/api/response-schemas"
import { failureMessage } from "@/lib/auth/errors"
import { redirectIfSessionExpired } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "Overview" }

/**
 * Allowed: signed in and verified.
 * Unverified redirects to /verify-email, signed out to /session-expired.
 */
export default async function Page() {
  const result = redirectIfSessionExpired(
    await authedRequest("GET", "/users/me", {
      responseSchema: userResponseSchema,
    })
  )

  if (!result.ok) {
    if (
      result.failure.kind === "api" &&
      result.failure.code === "EMAIL_NOT_VERIFIED"
    ) {
      redirect("/verify-email")
    }
    return <p>{failureMessage(result.failure)}</p>
  }

  return (
    <>
      <h1 className="font-heading text-2xl">Overview</h1>
      <p>Signed in as {result.data.display_name}.</p>
    </>
  )
}

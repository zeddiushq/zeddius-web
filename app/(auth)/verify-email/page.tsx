import { AlertCircleIcon } from "lucide-react"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { CheckInbox } from "./check-inbox"
import { VerifyToken } from "./verify-token"
import { LogoutButton } from "@/components/logout-button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { authedRequest } from "@/lib/api/client"
import { identityResponseSchema } from "@/lib/api/response-schemas"
import { failureMessage } from "@/lib/auth/errors"
import { redirectIfSessionExpired } from "@/lib/auth/guards"
import {
  getResendCooldownSeconds,
  hasLiveVerificationLink,
  hasSession,
} from "@/lib/session"

export const metadata: Metadata = { title: "Verify your email" }

/**
 * With a token (emailed link): anyone.
 * Without: signed in and unverified. Verified redirects to /overview,
 * signed out to /session-expired.
 */
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams
  if (typeof token === "string") {
    return <VerifyToken token={token} signedIn={await hasSession()} />
  }

  const result = redirectIfSessionExpired(
    await authedRequest("GET", "/auth/me", {
      responseSchema: identityResponseSchema,
    })
  )
  if (!result.ok) {
    return (
      <Empty className="flex-none p-0 md:p-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <AlertCircleIcon />
          </EmptyMedia>
          <EmptyTitle>Couldn&apos;t load this page</EmptyTitle>
          <EmptyDescription>{failureMessage(result.failure)}</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <LogoutButton />
        </EmptyContent>
      </Empty>
    )
  }
  if (result.data.email_verified_at !== null) redirect("/overview")

  return (
    <CheckInbox
      email={result.data.email}
      hasLiveVerificationLink={await hasLiveVerificationLink()}
      initialCooldownSeconds={await getResendCooldownSeconds()}
    />
  )
}

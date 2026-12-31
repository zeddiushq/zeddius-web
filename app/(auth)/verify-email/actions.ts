"use server"

import { z } from "zod"

import { authedRequest, unauthedRequest } from "@/lib/api/client"
import { failureMessage } from "@/lib/auth/errors"
import { redirectIfSessionExpired } from "@/lib/auth/guards"
import { markVerificationSent, RESEND_COOLDOWN_SECONDS } from "@/lib/session"

export async function verifyEmailAction(
  token: string
): Promise<{ verified: true } | { verified: false; error: string }> {
  const parsed = z.string().min(1).safeParse(token)
  if (!parsed.success) {
    return { verified: false, error: "This link is invalid or has expired." }
  }

  const result = await unauthedRequest("POST", "/auth/verify-email", {
    body: { token: parsed.data },
    responseSchema: z.void(),
  })
  if (!result.ok) {
    return {
      verified: false,
      error: failureMessage(result.failure, {
        UNAUTHORIZED: "This link is invalid or has expired.",
      }),
    }
  }

  return { verified: true }
}

export async function resendVerificationAction(): Promise<
  { sent: true; cooldownSeconds: number } | { sent: false; error: string }
> {
  const result = redirectIfSessionExpired(
    await authedRequest("POST", "/auth/resend-verification", {
      responseSchema: z.void(),
    })
  )
  if (!result.ok) {
    return { sent: false, error: failureMessage(result.failure) }
  }

  await markVerificationSent()
  return { sent: true, cooldownSeconds: RESEND_COOLDOWN_SECONDS }
}

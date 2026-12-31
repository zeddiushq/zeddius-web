"use server"

import { refresh } from "next/cache"
import { z } from "zod"

import { authedRequest } from "@/lib/api/client"
import { failureMessage } from "@/lib/auth/errors"
import { redirectIfSessionExpired } from "@/lib/auth/guards"

export async function revokeOtherSessionsAction(): Promise<
  { revoked: true } | { revoked: false; error: string }
> {
  const result = redirectIfSessionExpired(
    await authedRequest("DELETE", "/auth/sessions", {
      responseSchema: z.void(),
    })
  )
  if (!result.ok) {
    return { revoked: false, error: failureMessage(result.failure) }
  }

  refresh()
  return { revoked: true }
}

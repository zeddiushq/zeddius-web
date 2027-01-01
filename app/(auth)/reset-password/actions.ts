"use server"

import { z } from "zod"

import { unauthedRequest } from "@/lib/api/client"
import { failureMessage } from "@/lib/auth/errors"
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/auth/form-schemas"
import { clearSession } from "@/lib/session"

export async function resetPasswordAction(
  token: string,
  values: ResetPasswordValues
): Promise<
  | { status: "reset" }
  | { status: "invalid-link" }
  | { status: "error"; error: string }
> {
  const parsedToken = z.string().min(1).safeParse(token)
  if (!parsedToken.success) return { status: "invalid-link" }

  const parsed = resetPasswordSchema.safeParse(values)
  if (!parsed.success) {
    return { status: "error", error: "Use 8 to 128 characters." }
  }

  const result = await unauthedRequest("POST", "/auth/reset-password", {
    body: { token: parsedToken.data, new_password: parsed.data.password },
    responseSchema: z.void(),
  })
  if (!result.ok) {
    if (result.failure.kind === "api" && result.failure.status === 401) {
      return { status: "invalid-link" }
    }
    return { status: "error", error: failureMessage(result.failure) }
  }

  // The API revokes every session on reset, so this browser's cookies are dead.
  await clearSession()
  return { status: "reset" }
}

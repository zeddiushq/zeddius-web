"use server"

import { z } from "zod"

import { unauthedRequest } from "@/lib/api/client"
import { failureMessage } from "@/lib/auth/errors"
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/auth/form-schemas"

export async function forgotPasswordAction(
  values: ForgotPasswordValues
): Promise<{ sent: true } | { sent: false; error: string }> {
  const parsed = forgotPasswordSchema.safeParse(values)
  if (!parsed.success) {
    return { sent: false, error: "Enter a valid email address." }
  }

  const result = await unauthedRequest("POST", "/auth/forgot-password", {
    body: parsed.data,
    responseSchema: z.void(),
  })
  if (!result.ok) {
    return { sent: false, error: failureMessage(result.failure) }
  }

  return { sent: true }
}

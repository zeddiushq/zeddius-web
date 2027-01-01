"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { unauthedRequest } from "@/lib/api/client"
import { authResponseSchema } from "@/lib/api/response-schemas"
import { failureMessage } from "@/lib/auth/errors"
import { registerSchema, type RegisterValues } from "@/lib/auth/form-schemas"
import { markVerificationSent, setSession } from "@/lib/session"

export async function registerAction(
  values: RegisterValues
): Promise<{ error: string }> {
  const parsed = registerSchema.safeParse(values)
  if (!parsed.success) {
    return { error: "Check your details and try again." }
  }

  const result = await unauthedRequest("POST", "/auth/register", {
    body: parsed.data,
    responseSchema: authResponseSchema,
    userAgent: (await headers()).get("user-agent"),
  })
  if (!result.ok) {
    return { error: failureMessage(result.failure) }
  }

  await setSession(result.data)
  // Registering already emails the link.
  await markVerificationSent()
  redirect("/verify-email")
}

"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { unauthedRequest } from "@/lib/api/client"
import { authResponseSchema } from "@/lib/api/response-schemas"
import { failureMessage } from "@/lib/auth/errors"
import { loginSchema, type LoginValues } from "@/lib/auth/form-schemas"
import { setSession } from "@/lib/session"

export async function loginAction(
  values: LoginValues
): Promise<{ error: string }> {
  const parsed = loginSchema.safeParse(values)
  if (!parsed.success) {
    return { error: "Enter your email and password." }
  }

  const result = await unauthedRequest("POST", "/auth/login", {
    body: parsed.data,
    responseSchema: authResponseSchema,
    userAgent: (await headers()).get("user-agent"),
  })
  if (!result.ok) {
    return {
      error: failureMessage(result.failure, {
        UNAUTHORIZED: "Incorrect email or password.",
      }),
    }
  }

  await setSession(result.data)
  // Going straight there avoids a blank /overview frame before its own redirect.
  redirect(result.data.user.email_verified_at ? "/overview" : "/verify-email")
}

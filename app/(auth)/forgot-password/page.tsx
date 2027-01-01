import type { Metadata } from "next"

import { ForgotPasswordForm } from "./forgot-password-form"
import { redirectIfSignedIn } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "Forgot password" }

/**
 * Allowed: signed out.
 * Signed in: redirects to /overview.
 */
export default async function ForgotPasswordPage() {
  await redirectIfSignedIn()

  return <ForgotPasswordForm />
}

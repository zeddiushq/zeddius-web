import type { Metadata } from "next"

import { LoginForm } from "./login-form"
import { redirectIfSignedIn } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "Log in" }

/**
 * Allowed: signed out.
 * Signed in: redirects to /overview.
 */
export default async function LoginPage() {
  await redirectIfSignedIn()

  return <LoginForm />
}

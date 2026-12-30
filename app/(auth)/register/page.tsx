import type { Metadata } from "next"

import { RegisterForm } from "./register-form"
import { redirectIfSignedIn } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "Sign up" }

/**
 * Allowed: signed out.
 * Signed in: redirects to /overview.
 */
export default async function RegisterPage() {
  await redirectIfSignedIn()

  return <RegisterForm />
}

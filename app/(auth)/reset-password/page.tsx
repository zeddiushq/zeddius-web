import type { Metadata } from "next"

import { InvalidLink } from "./invalid-link"
import { ResetPasswordForm } from "./reset-password-form"

export const metadata: Metadata = { title: "Reset password" }

/**
 * Allowed: anyone, since the emailed token is the authorization.
 * No redirects. A missing token shows the invalid-link message.
 */
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams
  if (typeof token !== "string") return <InvalidLink />

  return <ResetPasswordForm token={token} />
}

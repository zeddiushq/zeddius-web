import Link from "next/link"

import { FlockBackground } from "./flock-background"
import { Button } from "@/components/ui/button"
import { redirectIfSignedIn } from "@/lib/auth/guards"

/**
 * Allowed: signed out.
 * Signed in: redirects to /overview.
 */
export default async function Page() {
  await redirectIfSignedIn()

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <FlockBackground />
      <Button size="lg" render={<Link href="/login" />}>
        Log in
      </Button>
      <Button variant="outline" size="lg" render={<Link href="/register" />}>
        Sign up
      </Button>
    </div>
  )
}

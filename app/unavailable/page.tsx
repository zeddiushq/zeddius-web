import { AlertCircleIcon } from "lucide-react"

import { Logo } from "@/components/logo"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { UNAVAILABLE_MESSAGE } from "@/lib/auth/errors"

/**
 * Allowed: only through proxy.ts's rewrite when a refresh fails, which keeps the original URL.
 * Direct visits are redirected to / by proxy.ts.
 */
export default function Page() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-6 p-6">
      <Logo />
      <div className="flex w-full max-w-sm flex-col gap-4">
        <Alert variant="error">
          <AlertCircleIcon />
          <AlertDescription>{UNAVAILABLE_MESSAGE}</AlertDescription>
        </Alert>
        {/* An empty href reloads the current URL. */}
        <Button size="lg" render={<a href="" />}>
          Try again
        </Button>
      </div>
    </main>
  )
}

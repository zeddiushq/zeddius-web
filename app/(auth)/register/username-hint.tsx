import { CheckIcon } from "lucide-react"

import type { UsernameAvailability } from "./use-username-availability"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

export function UsernameHint({
  availability,
  username,
}: {
  availability: UsernameAvailability
  username: string
}) {
  switch (availability.status) {
    case "checking":
      return (
        <>
          <Spinner className="size-3" />
          Checking availability…
        </>
      )
    case "available":
      return (
        <span className="flex items-center gap-1.5 text-success-foreground">
          <CheckIcon className="size-3" />@{username} is available
        </span>
      )
    case "rate-limited":
      return (
        <span>
          Too many checks. Trying again
          {/* Hidden so the live region doesn't announce every tick. */}
          <span aria-hidden> in {availability.secondsLeft}s</span>…
        </span>
      )
    case "error":
      return (
        <>
          Couldn&apos;t check availability.
          <Button variant="link" size="xs" onClick={availability.retry}>
            Try again
          </Button>
        </>
      )
    case "idle":
    case "unavailable": // shown by FieldError, like other input errors
      return "3–30 letters, numbers or underscores."
  }
}

"use client"

import { ErrorRetry } from "@/components/error-retry"

// Catches what the group boundaries can't: errors from their layouts. So it brings its own shell.
export default function Error({ retry }: { retry: () => void }) {
  return (
    <main className="flex min-h-svh items-center justify-center p-6">
      <ErrorRetry retry={retry} />
    </main>
  )
}

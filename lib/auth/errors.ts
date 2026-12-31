import type { ApiFailure } from "@/lib/api/client"

// Shown when proxy.ts can't refresh the session.
export const UNAVAILABLE_MESSAGE =
  "Couldn't reach Zeddius. Try again in a moment."

function sentence(message: string) {
  const capitalized = message.charAt(0).toUpperCase() + message.slice(1)
  return capitalized.endsWith(".") ? capitalized : `${capitalized}.`
}

// The API's 409 and 422 messages are written for people, so they're shown as is; byCode overrides per action.
export function failureMessage(
  failure: ApiFailure,
  byCode: Record<string, string> = {}
) {
  if (failure.kind === "network") return failure.message
  if (byCode[failure.code]) return byCode[failure.code]

  switch (failure.code) {
    case "TOO_MANY_REQUESTS":
      return "Too many attempts. Wait a moment and try again."
    case "CONFLICT":
    case "VALIDATION_FAILED":
      return sentence(failure.message)
    default:
      return "Something went wrong. Please try again."
  }
}

import { useCallback, useEffect, useState } from "react"

import { usernameAvailableResponseSchema } from "@/lib/api/response-schemas"
import { registerSchema } from "@/lib/auth/form-schemas"

const DEBOUNCE_MS = 400

type Result =
  | { username: string; status: "available" | "unavailable" | "error" }
  | { username: string; status: "rate-limited"; secondsLeft: number }
  | undefined

export type UsernameAvailability =
  | { status: "idle" | "checking" | "available" | "unavailable" }
  | { status: "rate-limited"; secondsLeft: number }
  | { status: "error"; retry: () => void }

// Advisory only: the register API stays the authority, so a failed check never blocks submitting.
export function useUsernameAvailability(input: string): UsernameAvailability {
  const parsed = registerSchema.shape.username.safeParse(input)
  const username = parsed.success ? parsed.data : null

  const [debounced, setDebounced] = useState<string | null>(null)
  const [result, setResult] = useState<Result>()
  // Bumped to check the same username again.
  const [attempt, setAttempt] = useState(0)

  const checkAgain = useCallback(() => {
    setResult(undefined)
    setAttempt((current) => current + 1)
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(username), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [username])

  useEffect(() => {
    if (!debounced) return

    const controller = new AbortController()

    async function check(candidate: string) {
      try {
        const res = await fetch(
          `/api/username/available?username=${encodeURIComponent(candidate)}`,
          { signal: controller.signal }
        )
        const retryAfter = res.headers.get("Retry-After")
        if (res.status === 429 && retryAfter !== null) {
          return setResult({
            username: candidate,
            status: "rate-limited",
            secondsLeft: Number(retryAfter),
          })
        }
        if (!res.ok) {
          return setResult({ username: candidate, status: "error" })
        }
        const { available } = usernameAvailableResponseSchema.parse(
          await res.json()
        )
        setResult({
          username: candidate,
          status: available ? "available" : "unavailable",
        })
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
        setResult({ username: candidate, status: "error" })
      }
    }

    check(debounced)
    return () => controller.abort()
  }, [debounced, attempt])

  // Counts down only while the limited username is still the one typed.
  useEffect(() => {
    if (result?.status !== "rate-limited" || result.username !== username)
      return

    const timer = setTimeout(() => {
      if (result.secondsLeft > 1) {
        setResult({ ...result, secondsLeft: result.secondsLeft - 1 })
      } else {
        checkAgain()
      }
    }, 1000)
    return () => clearTimeout(timer)
  }, [result, username, checkAgain])

  if (!username) return { status: "idle" }
  if (result?.username !== username) return { status: "checking" }
  if (result.status === "rate-limited") {
    return { status: "rate-limited", secondsLeft: result.secondsLeft }
  }
  if (result.status === "error") return { status: "error", retry: checkAgain }
  return { status: result.status }
}

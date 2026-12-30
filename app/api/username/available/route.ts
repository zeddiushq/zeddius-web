import { unauthedRequest } from "@/lib/api/client"
import { usernameAvailableResponseSchema } from "@/lib/api/response-schemas"
import { registerSchema } from "@/lib/auth/form-schemas"

export async function GET(request: Request) {
  const raw = new URL(request.url).searchParams.get("username") ?? ""
  const username = registerSchema.shape.username.safeParse(raw)
  if (!username.success) {
    return Response.json({ error: "Invalid username." }, { status: 400 })
  }

  const result = await unauthedRequest(
    "GET",
    `/auth/username/${encodeURIComponent(username.data)}/available`,
    { responseSchema: usernameAvailableResponseSchema }
  )
  if (!result.ok) {
    const { failure } = result
    if (failure.kind === "api" && failure.status === 429) {
      const headers = new Headers()
      if (failure.retryAfterSeconds !== undefined) {
        headers.set("Retry-After", String(failure.retryAfterSeconds))
      }
      return Response.json({ error: failure.message }, { status: 429, headers })
    }
    return Response.json({ error: failure.message }, { status: 502 })
  }

  return Response.json(result.data)
}

"use server"

import { redirect } from "next/navigation"
import { z } from "zod"

import { authedRequest } from "@/lib/api/client"
import { clearSession } from "@/lib/session"

export async function logoutAction(): Promise<void> {
  // Best effort: the cookies are cleared even if the API can't revoke the token.
  await authedRequest("POST", "/auth/logout", { responseSchema: z.void() })
  await clearSession()
  redirect("/login")
}

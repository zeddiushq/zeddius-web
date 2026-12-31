"use client"

import { useTransition } from "react"

import { Button } from "@/components/ui/button"
import { logoutAction } from "@/lib/auth/logout-action"

export function LogoutButton({
  variant = "outline",
}: {
  variant?: "outline" | "ghost"
}) {
  const [isPending, startTransition] = useTransition()

  return (
    <Button
      variant={variant}
      onClick={() => startTransition(logoutAction)}
      loading={isPending}
    >
      Log out
    </Button>
  )
}

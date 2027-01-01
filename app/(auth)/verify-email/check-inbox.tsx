"use client"

import { AlertCircleIcon, CheckIcon, MailIcon } from "lucide-react"
import { useEffect, useState, useTransition } from "react"

import { resendVerificationAction } from "./actions"
import { LogoutButton } from "@/components/logout-button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

type Status = { kind: "sent" } | { kind: "error"; message: string }

export function CheckInbox({
  email,
  hasLiveVerificationLink,
  initialCooldownSeconds,
}: {
  email: string
  hasLiveVerificationLink: boolean
  initialCooldownSeconds: number
}) {
  const [cooldown, setCooldown] = useState(initialCooldownSeconds)
  const [status, setStatus] = useState<Status | null>(null)
  const [isSending, startSending] = useTransition()
  const linkSent = hasLiveVerificationLink || status?.kind === "sent"

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  function resend() {
    setStatus(null)
    startSending(async () => {
      const result = await resendVerificationAction()
      if (!result.sent) {
        setStatus({ kind: "error", message: result.error })
        return
      }
      setCooldown(result.cooldownSeconds)
      setStatus({ kind: "sent" })
    })
  }

  return (
    // flex-none keeps the layout's logo and content centered together.
    <Empty className="flex-none p-0 md:p-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MailIcon />
        </EmptyMedia>
        <EmptyTitle>
          {linkSent ? "Check your inbox" : "Verify your email"}
        </EmptyTitle>
        <EmptyDescription>
          {linkSent
            ? `We sent a verification link to ${email}. It expires in 30 minutes.`
            : `${email} isn't verified yet. Send a new link to finish setting up your account.`}
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {status?.kind === "error" ? (
          <Alert variant="error" className="text-left">
            <AlertCircleIcon />
            <AlertDescription>{status.message}</AlertDescription>
          </Alert>
        ) : status?.kind === "sent" ? (
          <Alert variant="success" className="text-left">
            <CheckIcon />
            <AlertDescription>A new link is on its way.</AlertDescription>
          </Alert>
        ) : null}
        <Button
          className="w-full"
          size="lg"
          onClick={resend}
          loading={isSending}
          disabled={cooldown > 0}
        >
          {cooldown > 0
            ? `Resend in ${cooldown}s`
            : linkSent
              ? "Resend email"
              : "Send a new link"}
        </Button>
        <LogoutButton variant="ghost" />
      </EmptyContent>
    </Empty>
  )
}

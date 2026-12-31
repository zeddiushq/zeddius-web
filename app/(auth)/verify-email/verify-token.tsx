"use client"

import { AlertCircleIcon, CircleCheckIcon, MailCheckIcon } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"

import { verifyEmailAction } from "./actions"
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

// Verifying takes a click: email scanners open links, which would burn the one-time token.
export function VerifyToken({
  token,
  signedIn,
}: {
  token: string
  signedIn: boolean
}) {
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof verifyEmailAction>
  > | null>(null)
  const [isVerifying, startVerifying] = useTransition()

  function verify() {
    startVerifying(async () => {
      setResult(await verifyEmailAction(token))
    })
  }

  if (result?.verified) {
    return (
      <Empty className="flex-none p-0 md:p-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleCheckIcon />
          </EmptyMedia>
          <EmptyTitle>Email verified</EmptyTitle>
          <EmptyDescription>Your account is ready.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            className="w-full"
            size="lg"
            render={<Link href={signedIn ? "/overview" : "/login"} />}
          >
            {signedIn ? "Continue" : "Log in"}
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Empty className="flex-none p-0 md:p-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MailCheckIcon />
        </EmptyMedia>
        <EmptyTitle>Verify your email</EmptyTitle>
        <EmptyDescription>
          Confirm this address to finish setting up your account.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        {result ? (
          <Alert variant="error" className="text-left">
            <AlertCircleIcon />
            <AlertDescription>{result.error}</AlertDescription>
          </Alert>
        ) : null}
        <Button
          className="w-full"
          size="lg"
          onClick={verify}
          loading={isVerifying}
        >
          Verify email
        </Button>
        {result ? (
          <Button
            variant="ghost"
            render={<Link href={signedIn ? "/verify-email" : "/login"} />}
          >
            {signedIn ? "Get a new link" : "Log in to get a new link"}
          </Button>
        ) : null}
      </EmptyContent>
    </Empty>
  )
}

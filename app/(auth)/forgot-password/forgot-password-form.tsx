"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircleIcon, MailIcon } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"

import { forgotPasswordAction } from "./actions"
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/ui/frame"
import { Input } from "@/components/ui/input"
import {
  forgotPasswordSchema,
  type ForgotPasswordValues,
} from "@/lib/auth/form-schemas"

export function ForgotPasswordForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const { control, handleSubmit } = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    mode: "onTouched",
    defaultValues: { email: "" },
  })

  function onSubmit(values: ForgotPasswordValues) {
    setFormError(null)
    startTransition(async () => {
      const result = await forgotPasswordAction(values)
      if (result.sent) {
        setSentTo(values.email)
      } else {
        setFormError(result.error)
      }
    })
  }

  if (sentTo) {
    return (
      <Empty className="flex-none p-0 md:p-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <MailIcon />
          </EmptyMedia>
          <EmptyTitle>Check your inbox</EmptyTitle>
          <EmptyDescription>
            If an account exists for {sentTo}, we sent a reset link. It expires
            in 30 minutes.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button className="w-full" size="lg" render={<Link href="/login" />}>
            Back to log in
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Frame className="w-full max-w-sm">
      <FrameHeader>
        <FrameTitle>Forgot your password?</FrameTitle>
        <FrameDescription>
          Enter your email and we&apos;ll send you a reset link.
        </FrameDescription>
      </FrameHeader>
      <FramePanel>
        <Form
          // Before hydration a submit is native, and GET would put the fields in the URL.
          method="post"
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          {formError ? (
            <Alert variant="error">
              <AlertCircleIcon />
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <Controller
            name="email"
            control={control}
            render={({ field, fieldState }) => (
              <Field
                name={field.name}
                invalid={fieldState.invalid}
                touched={fieldState.isTouched}
                dirty={fieldState.isDirty}
              >
                <FieldLabel>Email</FieldLabel>
                <Input
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                  type="text"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                />
                <FieldError match={!!fieldState.error}>
                  {fieldState.error?.message}
                </FieldError>
              </Field>
            )}
          />
          <Button type="submit" size="lg" loading={isPending}>
            Send reset link
          </Button>
        </Form>
      </FramePanel>
      <FrameFooter>
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="text-foreground underline-offset-4 hover:underline"
          >
            Back to log in
          </Link>
        </p>
      </FrameFooter>
    </Frame>
  )
}

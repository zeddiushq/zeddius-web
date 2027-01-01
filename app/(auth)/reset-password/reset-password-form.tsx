"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircleIcon, CircleCheckIcon } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"

import { resetPasswordAction } from "./actions"
import { InvalidLink } from "./invalid-link"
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
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Form } from "@/components/ui/form"
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/ui/frame"
import { PasswordInput } from "@/components/password-input"
import {
  resetPasswordSchema,
  type ResetPasswordValues,
} from "@/lib/auth/form-schemas"

export function ResetPasswordForm({ token }: { token: string }) {
  const [result, setResult] = useState<Awaited<
    ReturnType<typeof resetPasswordAction>
  > | null>(null)
  const [isPending, startTransition] = useTransition()
  const { control, handleSubmit } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onTouched",
    defaultValues: { password: "" },
  })

  function onSubmit(values: ResetPasswordValues) {
    setResult(null)
    startTransition(async () => {
      setResult(await resetPasswordAction(token, values))
    })
  }

  if (result?.status === "invalid-link") return <InvalidLink />

  if (result?.status === "reset") {
    return (
      <Empty className="flex-none p-0 md:p-0">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <CircleCheckIcon />
          </EmptyMedia>
          <EmptyTitle>Password updated</EmptyTitle>
          <EmptyDescription>
            You&apos;ve been logged out everywhere. Log in with your new
            password.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button className="w-full" size="lg" render={<Link href="/login" />}>
            Log in
          </Button>
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <Frame className="w-full max-w-sm">
      <FrameHeader>
        <FrameTitle>Choose a new password</FrameTitle>
        <FrameDescription>
          This logs you out on all your devices.
        </FrameDescription>
      </FrameHeader>
      <FramePanel>
        <Form
          // Before hydration a submit is native, and GET would put the fields in the URL.
          method="post"
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          {result?.status === "error" ? (
            <Alert variant="error">
              <AlertCircleIcon />
              <AlertDescription>{result.error}</AlertDescription>
            </Alert>
          ) : null}
          <Controller
            name="password"
            control={control}
            render={({ field, fieldState }) => (
              <Field
                name={field.name}
                invalid={fieldState.invalid}
                touched={fieldState.isTouched}
                dirty={fieldState.isDirty}
              >
                <FieldLabel>New password</FieldLabel>
                <PasswordInput
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                  autoComplete="new-password"
                />
                <FieldDescription>At least 8 characters.</FieldDescription>
                <FieldError match={!!fieldState.error}>
                  {fieldState.error?.message}
                </FieldError>
              </Field>
            )}
          />
          <Button type="submit" size="lg" loading={isPending}>
            Update password
          </Button>
        </Form>
      </FramePanel>
    </Frame>
  )
}

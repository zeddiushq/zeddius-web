"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircleIcon } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { Controller, useForm } from "react-hook-form"

import { loginAction } from "./actions"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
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
import { PasswordInput } from "@/components/password-input"
import { ProviderButtons } from "@/components/provider-buttons"
import { loginSchema, type LoginValues } from "@/lib/auth/form-schemas"

export function LoginForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const { control, handleSubmit } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  })

  // No try/catch: the action's redirect() rejects this await, and Next has to receive it.
  function onSubmit(values: LoginValues) {
    setFormError(null)
    startTransition(async () => {
      const result = await loginAction(values)
      setFormError(result.error)
    })
  }

  return (
    <Frame className="w-full max-w-sm">
      <FrameHeader>
        <FrameTitle>Welcome back</FrameTitle>
        <FrameDescription>Log in to your Zeddius account</FrameDescription>
      </FrameHeader>
      <FramePanel className="flex flex-col gap-4">
        <ProviderButtons />
        <Form
          // Before hydration a submit is native, and GET would put the fields in the URL.
          method="post"
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(onSubmit)}
        >
          {formError ? (
            <Alert variant="error">
              <AlertCircleIcon />
              <AlertTitle>Unable to log in</AlertTitle>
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
                  autoComplete="username"
                  placeholder="you@example.com"
                />
                <FieldError match={!!fieldState.error}>
                  {fieldState.error?.message}
                </FieldError>
              </Field>
            )}
          />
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
                <div className="flex w-full items-center justify-between">
                  <FieldLabel>Password</FieldLabel>
                  <Link
                    href="/forgot-password"
                    className="text-xs text-muted-foreground underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <PasswordInput
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                  autoComplete="current-password"
                />
                <FieldError match={!!fieldState.error}>
                  {fieldState.error?.message}
                </FieldError>
              </Field>
            )}
          />
          <Button type="submit" size="lg" loading={isPending}>
            Log in
          </Button>
        </Form>
      </FramePanel>
      <FrameFooter>
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="text-foreground underline-offset-4 hover:underline"
          >
            Sign up
          </Link>
        </p>
      </FrameFooter>
    </Frame>
  )
}

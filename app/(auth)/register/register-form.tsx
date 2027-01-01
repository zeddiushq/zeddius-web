"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { AlertCircleIcon } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { Controller, useForm, useWatch } from "react-hook-form"

import { registerAction } from "./actions"
import { useUsernameAvailability } from "./use-username-availability"
import { UsernameHint } from "./username-hint"
import { ProviderButtons } from "@/components/provider-buttons"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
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
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/ui/frame"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group"
import { PasswordInput } from "@/components/password-input"
import { registerSchema, type RegisterValues } from "@/lib/auth/form-schemas"

export function RegisterForm() {
  const [formError, setFormError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const { control, handleSubmit } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: { display_name: "", username: "", email: "", password: "" },
  })
  const username = useWatch({ control, name: "username" })
  const availability = useUsernameAvailability(username)

  // No try/catch: the action's redirect() rejects this await, and Next has to receive it.
  function onSubmit(values: RegisterValues) {
    setFormError(null)
    startTransition(async () => {
      const result = await registerAction(values)
      setFormError(result.error)
    })
  }

  return (
    <Frame className="w-full max-w-sm">
      <FrameHeader>
        <FrameTitle>Create your account</FrameTitle>
        <FrameDescription>Sign up to start using Zeddius</FrameDescription>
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
              <AlertTitle>Unable to sign up</AlertTitle>
              <AlertDescription>{formError}</AlertDescription>
            </Alert>
          ) : null}
          <Controller
            name="display_name"
            control={control}
            render={({ field, fieldState }) => (
              <Field
                name={field.name}
                invalid={fieldState.invalid}
                touched={fieldState.isTouched}
                dirty={fieldState.isDirty}
              >
                <FieldLabel>Name</FieldLabel>
                <Input
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                  type="text"
                  autoComplete="name"
                  placeholder="Your name"
                />
                <FieldError match={!!fieldState.error}>
                  {fieldState.error?.message}
                </FieldError>
              </Field>
            )}
          />
          <Controller
            name="username"
            control={control}
            render={({ field, fieldState }) => {
              const unavailable = availability.status === "unavailable"
              return (
                <Field
                  name={field.name}
                  invalid={fieldState.invalid || unavailable}
                  touched={fieldState.isTouched}
                  dirty={fieldState.isDirty}
                >
                  <FieldLabel>Username</FieldLabel>
                  <InputGroup className="has-data-[align=inline-start]:**:[input]:ps-0">
                    <InputGroupAddon>
                      <InputGroupText>zeddius.com/</InputGroupText>
                    </InputGroupAddon>
                    <InputGroupInput
                      name={field.name}
                      ref={field.ref}
                      value={field.value}
                      onBlur={field.onBlur}
                      onValueChange={field.onChange}
                      type="text"
                      autoCapitalize="none"
                      autoComplete="off"
                    />
                  </InputGroup>
                  <FieldDescription
                    aria-live="polite"
                    className="flex items-center gap-1.5"
                  >
                    <UsernameHint
                      availability={availability}
                      username={username.trim()}
                    />
                  </FieldDescription>
                  <FieldError match={!!fieldState.error || unavailable}>
                    {fieldState.error?.message ??
                      "That username isn't available."}
                  </FieldError>
                </Field>
              )
            }}
          />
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
                <FieldLabel>Password</FieldLabel>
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
            Create account
          </Button>
        </Form>
      </FramePanel>
      <FrameFooter>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="text-foreground underline-offset-4 hover:underline"
          >
            Log in
          </Link>
        </p>
      </FrameFooter>
    </Frame>
  )
}

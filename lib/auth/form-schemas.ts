import { z } from "zod"

const emailSchema = z
  .string()
  .trim()
  .pipe(z.email("Enter a valid email address."))

const newPasswordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use 128 characters or fewer.")

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password."),
})

// Mirrors zeddius-api's basic rules for fast feedback; the API stays the authority (it also rejects reserved usernames).
export const registerSchema = z.object({
  display_name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(50, "Use 50 characters or fewer."),
  username: z
    .string()
    .trim()
    .min(3, "Use at least 3 characters.")
    .max(30, "Use 30 characters or fewer.")
    .regex(/^[A-Za-z0-9_]+$/, "Use letters, numbers and underscores only."),
  email: emailSchema,
  password: newPasswordSchema,
})

export const forgotPasswordSchema = z.object({ email: emailSchema })

export const resetPasswordSchema = z.object({ password: newPasswordSchema })

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>

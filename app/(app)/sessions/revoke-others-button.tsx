"use client"

import { AlertCircleIcon } from "lucide-react"
import { useState, useTransition } from "react"

import { revokeOtherSessionsAction } from "./actions"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogPopup,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function RevokeOthersButton() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function revoke() {
    setError(null)
    startTransition(async () => {
      const result = await revokeOtherSessionsAction()
      if (result.revoked) {
        setOpen(false)
      } else {
        setError(result.error)
      }
    })
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="destructive-outline" />}>
        Log out other devices
      </AlertDialogTrigger>
      <AlertDialogPopup>
        <AlertDialogHeader>
          <AlertDialogTitle>Log out other devices?</AlertDialogTitle>
          <AlertDialogDescription>
            You&apos;ll stay logged in here. Every other device has to log in
            again.
          </AlertDialogDescription>
          {error ? (
            <Alert variant="error">
              <AlertCircleIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="ghost" />}>
            Cancel
          </AlertDialogClose>
          <Button variant="destructive" onClick={revoke} loading={isPending}>
            Log out others
          </Button>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  )
}

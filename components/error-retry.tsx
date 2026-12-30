import { AlertCircleIcon } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"

export function ErrorRetry({ retry }: { retry: () => void }) {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Alert variant="error">
        <AlertCircleIcon />
        <AlertDescription>
          Something went wrong. Please try again.
        </AlertDescription>
      </Alert>
      <Button size="lg" onClick={() => retry()}>
        Try again
      </Button>
    </div>
  )
}

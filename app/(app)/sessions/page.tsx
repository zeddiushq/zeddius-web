import type { Metadata } from "next"
import { z } from "zod"

import { describeDevice, timeAgo } from "./describe"
import { RevokeOthersButton } from "./revoke-others-button"
import { Badge } from "@/components/ui/badge"
import { Frame, FramePanel } from "@/components/ui/frame"
import { authedRequest } from "@/lib/api/client"
import { sessionResponseSchema } from "@/lib/api/response-schemas"
import { failureMessage } from "@/lib/auth/errors"
import { redirectIfSessionExpired } from "@/lib/auth/guards"

export const metadata: Metadata = { title: "Devices" }

/**
 * Allowed: signed in, verified or not.
 * Signed out: redirects to /session-expired.
 */
export default async function SessionsPage() {
  const result = redirectIfSessionExpired(
    await authedRequest("GET", "/auth/sessions", {
      responseSchema: z.array(sessionResponseSchema),
    })
  )

  return (
    <>
      <h1 className="font-heading text-2xl">Devices</h1>
      {result.ok ? (
        <>
          <Frame>
            {result.data.map((session) => (
              <FramePanel
                key={session.id}
                className="flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-medium">
                    {describeDevice(session.user_agent)}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Active {timeAgo(session.created_at)}
                  </p>
                </div>
                {session.is_current ? <Badge>This device</Badge> : null}
              </FramePanel>
            ))}
          </Frame>
          {result.data.some((session) => !session.is_current) ? (
            <div>
              <RevokeOthersButton />
            </div>
          ) : null}
        </>
      ) : (
        <p>{failureMessage(result.failure)}</p>
      )}
    </>
  )
}

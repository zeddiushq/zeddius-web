import { LinkIcon } from "lucide-react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export function InvalidLink() {
  return (
    <Empty className="flex-none p-0 md:p-0">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <LinkIcon />
        </EmptyMedia>
        <EmptyTitle>This link doesn&apos;t work</EmptyTitle>
        <EmptyDescription>
          It may have expired or already been used.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          className="w-full"
          size="lg"
          render={<Link href="/forgot-password" />}
        >
          Request a new link
        </Button>
      </EmptyContent>
    </Empty>
  )
}

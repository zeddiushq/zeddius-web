import Link from "next/link"

import { Logo } from "@/components/logo"
import { LogoutButton } from "@/components/logout-button"
import { Button } from "@/components/ui/button"

// No access checks here: layouts don't re-run on navigation, so each page does its own.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex min-h-svh w-full max-w-lg flex-col gap-6 p-6">
      <header className="flex items-center justify-between">
        <Logo href="/overview" />
        <nav className="flex items-center gap-2">
          <Button variant="ghost" render={<Link href="/overview" />}>
            Overview
          </Button>
          <Button variant="ghost" render={<Link href="/sessions" />}>
            Devices
          </Button>
          <LogoutButton />
        </nav>
      </header>
      <main className="flex flex-col gap-4">{children}</main>
    </div>
  )
}

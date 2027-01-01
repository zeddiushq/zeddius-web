import { AppleIcon, GoogleIcon } from "@/components/provider-icons"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"

export function ProviderButtons() {
  return (
    <>
      <div className="flex flex-col gap-2">
        <Button variant="secondary" size="lg" className="w-full" disabled>
          <AppleIcon />
          Apple coming soon
        </Button>
        <Button variant="secondary" size="lg" className="w-full" disabled>
          <GoogleIcon />
          Google coming soon
        </Button>
      </div>
      <div className="relative h-5 text-sm">
        <Separator className="absolute inset-0 top-1/2" />
        <span className="relative mx-auto block w-fit bg-background px-2 text-muted-foreground">
          or continue with email
        </span>
      </div>
    </>
  )
}

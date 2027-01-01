"use client"

import { EyeIcon, EyeOffIcon } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import type { InputProps } from "@/components/ui/input"
import { Tooltip, TooltipPopup, TooltipTrigger } from "@/components/ui/tooltip"

export function PasswordInput(props: Omit<InputProps, "type">) {
  const [isVisible, setIsVisible] = useState(false)
  const toggleLabel = isVisible ? "Hide password" : "Show password"

  return (
    <InputGroup>
      <InputGroupInput
        {...props}
        type={isVisible ? "text" : "password"}
        // A revealed password is a text field: keep the browser from altering or spellchecking it.
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      <InputGroupAddon align="inline-end">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                aria-label={toggleLabel}
                onClick={() => setIsVisible((current) => !current)}
                // Keeps focus in the input, so revealing doesn't count as leaving the field.
                onMouseDown={(event) => event.preventDefault()}
                size="icon-xs"
                variant="ghost"
              />
            }
          >
            {isVisible ? <EyeOffIcon /> : <EyeIcon />}
          </TooltipTrigger>
          <TooltipPopup>{toggleLabel}</TooltipPopup>
        </Tooltip>
      </InputGroupAddon>
    </InputGroup>
  )
}

import * as React from "react"
import { cn } from "@/lib/shadcn-utils"

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-[var(--control-height-md)] w-full rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-surface px-3 text-[length:var(--text-field)] text-foreground placeholder:text-muted transition-colors duration-[var(--duration-fast)] hover:border-[color-mix(in_oklab,var(--text-muted)_70%,var(--border-strong))] focus-visible:border-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-50 ",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }

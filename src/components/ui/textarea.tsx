import * as React from "react"
import { cn } from "@/lib/shadcn-utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-surface px-3 py-2 text-[length:var(--text-field)] leading-[var(--leading-body)] text-foreground placeholder:text-muted transition-colors duration-[var(--duration-fast)] hover:border-[color-mix(in_oklab,var(--text-muted)_70%,var(--border-strong))] focus-visible:border-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-50 ",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }

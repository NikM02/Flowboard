import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/shadcn-utils"

const badgeVariants = cva(
  "inline-flex items-center rounded-[var(--radius-md)] border border-transparent px-2.5 py-0.5 font-sans text-xs font-medium leading-none tracking-[var(--tracking-body)] tabular-nums whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        default:
          "bg-[color-mix(in_oklab,var(--text-secondary)_10%,var(--surface))] text-[color-mix(in_oklab,var(--text-secondary)_84%,var(--foreground))]",
        secondary:
          "bg-surface-muted text-secondary border-border",
        destructive:
          "bg-[color-mix(in_oklab,var(--danger)_10%,var(--surface))] text-[color-mix(in_oklab,var(--danger)_84%,var(--foreground))]",
        outline: "bg-transparent text-secondary border-border",
        low:
          "bg-[color-mix(in_oklab,var(--v2-green)_10%,var(--surface))] text-[color-mix(in_oklab,var(--v2-green)_84%,var(--foreground))]",
        medium:
          "bg-[color-mix(in_oklab,var(--v2-amber)_10%,var(--surface))] text-[color-mix(in_oklab,var(--v2-amber)_84%,var(--foreground))]",
        high:
          "bg-[color-mix(in_oklab,var(--v2-red)_10%,var(--surface))] text-[color-mix(in_oklab,var(--v2-red)_84%,var(--foreground))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }

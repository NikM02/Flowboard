"use client"

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/shadcn-utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] border border-transparent text-sm font-medium leading-[var(--leading-body)] transition-[color,background-color,border-color,opacity,box-shadow] duration-[var(--duration-fast)] ease-[var(--ease-standard)] active:scale-[var(--press-scale,.97)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-foreground text-background shadow-[var(--shadow-resting)] hover:opacity-90",
        destructive:
          "bg-surface text-danger border-border hover:border-danger hover:bg-surface-muted",
        outline:
          "bg-surface text-foreground border-border shadow-[var(--shadow-resting)] hover:bg-surface-muted hover:border-border-strong",
        secondary:
          "bg-accent-subtle text-accent-strong hover:bg-accent-subtle/80",
        ghost:
          "text-secondary hover:bg-surface-muted hover:text-foreground",
        link:
          "text-accent underline-offset-4 hover:underline",
      },
      size: {
        default: "h-[var(--control-height-md)] px-4",
        sm: "h-[var(--control-height-sm)] px-3 text-xs",
        lg: "h-[var(--control-height-lg)] px-6",
        icon: "h-[var(--control-height-md)] w-[var(--control-height-md)]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)
export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }

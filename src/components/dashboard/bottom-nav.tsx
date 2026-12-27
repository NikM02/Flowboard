"use client"

import { useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  LayoutDashboard, ListTodo, Wallet, Plus, X,
  Compass, Heart, GraduationCap, Sparkles, CalendarClock,
} from "lucide-react"
import { cn } from "@/lib/shadcn-utils"

const primaryItems = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/networth", label: "Networth", icon: Wallet },
  { href: "/habits", label: "Health", icon: Heart },
]

const moreItems = [
  { href: "/north-star", label: "North Star", icon: Compass },
  { href: "/skills", label: "Skills", icon: GraduationCap },
  { href: "/future", label: "Future", icon: Sparkles },
]

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)

  const navigate = (href: string) => {
    router.push(href)
    setOpen(false)
  }

  return (
    <>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[var(--scrim)] backdrop-blur-[2px] md:hidden"
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
              className="fixed bottom-[calc(env(safe-area-inset-bottom)+5rem)] left-4 right-4 z-50 rounded-[var(--radius-panel)] border border-border bg-[color-mix(in_oklab,var(--surface-raised)_95%,transparent)] backdrop-blur-xl p-3 shadow-[var(--shadow-floating)] md:hidden"
            >
              <div className="grid grid-cols-3 gap-2">
                {moreItems.map((item) => {
                  const Icon = item.icon
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
                  return (
                    <button
                      key={item.href}
                      onClick={() => navigate(item.href)}
                      className={cn(
                        "flex flex-col items-center gap-1.5 rounded-[var(--radius-control)] px-2 py-3 transition-all",
                        isActive
                          ? "bg-accent text-accent-foreground "
                          : "bg-surface-muted text-secondary hover:bg-[var(--neutral-3)] "
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-[10px] font-medium">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <nav className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] left-3 right-3 z-40 overflow-hidden rounded-[var(--radius-panel)] border border-border bg-[color-mix(in_oklab,var(--surface)_90%,transparent)] shadow-[var(--shadow-raised)] backdrop-blur-xl md:hidden">
        <div className="flex items-center justify-around px-1 py-1.5">
          {primaryItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={cn(
                  "flex flex-col items-center gap-0.5 rounded-[var(--radius-control)] px-3 py-1.5 text-[10px] font-medium transition-all duration-200",
                  isActive
                    ? "text-foreground "
                    : "text-muted hover:text-secondary "
                )}
              >
                <Icon className={cn(
                  "h-5 w-5 transition-colors duration-200",
                  isActive
                    ? "text-foreground "
                    : "text-muted "
                )} />
                <span>{item.label}</span>
              </button>
            )
          })}

          <button
            onClick={() => setOpen(!open)}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-[var(--radius-control)] px-3 py-1.5 text-[10px] font-medium transition-all duration-200",
              open
                ? "text-foreground "
                : "text-muted hover:text-secondary "
            )}
          >
            <div className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full transition-all",
              open
                ? "bg-foreground text-background "
                : "bg-accent text-accent-foreground hover:opacity-90 "
            )}>
              {open ? <X className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
            </div>
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  )
}

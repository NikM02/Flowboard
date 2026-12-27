"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Sun, Moon, Check, X } from "lucide-react"
import { useThemeStore, type ColorTheme } from "@/store/use-theme-store"
import { cn } from "@/lib/shadcn-utils"

const themes: { key: ColorTheme; label: string; icon: typeof Sun; gradient: string }[] = [
  { key: "light", label: "Light", icon: Sun, gradient: "linear-gradient(135deg, var(--neutral-0), var(--neutral-3))" },
  { key: "dark", label: "Dark", icon: Moon, gradient: "linear-gradient(135deg, var(--neutral-9), var(--neutral-11))" },
]

export function ThemePicker({ variant = "desktop" }: { variant?: "desktop" | "mobile" }) {
  const [open, setOpen] = useState(false)
  const { colorTheme, setColorTheme } = useThemeStore()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [open])

  if (variant === "mobile") {
    return (
      <div ref={ref} className="relative">
        <button
          onClick={() => setOpen(!open)}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-[var(--radius-control)] px-3 py-1.5 text-[10px] font-medium transition-all duration-200",
            open
              ? "text-neutral-900 "
              : "text-neutral-400 hover:text-neutral-600 "
          )}
        >
          <div
            className="h-5 w-5 rounded-full shadow-sm ring-1 ring-white/20"
            style={{ background: themes.find((t) => t.key === colorTheme)?.gradient }}
          />
          <span>Theme</span>
        </button>

        <AnimatePresence>
          {open && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-neutral-950/50 md:hidden"
                onClick={() => setOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.9 }}
                transition={{ type: "spring", damping: 25, stiffness: 350 }}
                className=" fixed bottom-[calc(env(safe-area-inset-bottom)+5rem)] left-4 right-4 z-50 rounded-[var(--radius-panel)] border border-border bg-surface p-4 shadow-floating md:hidden"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-neutral-900 ">Theme</span>
                  <button onClick={() => setOpen(false)} className="text-neutral-400 hover:text-neutral-600">
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {themes.map((t) => {
                    const Icon = t.icon
                    const isActive = colorTheme === t.key
                    return (
                      <button
                        key={t.key}
                        onClick={() => { setColorTheme(t.key); setOpen(false) }}
                        className="flex flex-col items-center gap-1.5"
                      >
                        <div
                          className={cn(
                            "relative h-10 w-10 rounded-[var(--radius-control)] shadow-md transition-all",
                            isActive && "ring-2 ring-neutral-900 ring-offset-2 ring-offset-white "
                          )}
                          style={{ background: t.gradient }}
                        >
                          <Icon className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-sm" />
                          {isActive && (
                            <div className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-900 ">
                              <Check className="h-2.5 w-2.5 text-white " />
                            </div>
                          )}
                        </div>
                        <span className="text-[9px] font-medium text-neutral-600 ">{t.label}</span>
                      </button>
                    )
                  })}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-control)] bg-surface shadow-resting border border-border text-neutral-600 transition-all hover:shadow-raised "
        title="Change theme"
      >
        <div
          className="h-5 w-5 rounded-full shadow-inner"
          style={{ background: themes.find((t) => t.key === colorTheme)?.gradient }}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className=" absolute bottom-14 right-0 z-50 w-44 rounded-[var(--radius-panel)] border border-border bg-surface p-2.5 shadow-floating "
          >
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-neutral-400">Theme</p>
            <div className="mt-1 space-y-0.5">
              {themes.map((t) => {
                const Icon = t.icon
                const isActive = colorTheme === t.key
                return (
                  <button
                    key={t.key}
                    onClick={() => { setColorTheme(t.key); setOpen(false) }}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left transition-all",
                      isActive
                        ? "bg-neutral-100 "
                        : "hover:bg-neutral-50"
                    )}
                  >
                    <div
                      className={cn(
                        "h-7 w-7 shrink-0 rounded-[var(--radius-control)] shadow-md transition-all",
                        isActive && "ring-2 ring-neutral-900 ring-offset-1 ring-offset-white "
                      )}
                      style={{ background: t.gradient }}
                    >
                      <div className="flex h-full w-full items-center justify-center">
                        <Icon className="h-3.5 w-3.5 text-white drop-shadow-sm" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-neutral-900 ">{t.label}</span>
                    {isActive && <Check className="ml-auto h-3.5 w-3.5 text-neutral-900 " />}
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

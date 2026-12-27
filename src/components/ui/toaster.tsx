"use client"

import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, XCircle, Info, X, Plus, Pencil, Trash2 } from "lucide-react"
import { useToastStore } from "@/store/use-toast-store"

const icons = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
}



const colors = {
  success: "text-[var(--v2-green)] ",
  error: "text-[var(--v2-red)] ",
  info: "text-[var(--link-accent)] ",
}

export function Toaster() {
  const { toasts, dismiss } = useToastStore()

  return (
    <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+1rem)] right-3 left-3 z-[100] flex flex-col gap-2 sm:left-auto sm:right-4">
      <AnimatePresence>
        {toasts.map((toast) => {
          const Icon = icons[toast.type]
          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.9 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className={`flex w-full items-start gap-3 rounded-[var(--radius-panel)] border border-border bg-surface-raised p-4 shadow-[var(--shadow-floating)] sm:w-80 ${colors[toast.type]}`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-md)] bg-surface-muted text-current ">
                <Icon className="h-3.5 w-3.5" />
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs opacity-80 truncate">{toast.description}</p>
                )}
              </div>
              <button onClick={() => dismiss(toast.id)} className="shrink-0 rounded-[var(--radius-control)] p-0.5 opacity-60 hover:opacity-100">
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

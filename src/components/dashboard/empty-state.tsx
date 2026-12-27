"use client"

import { motion } from "framer-motion"
import { ClipboardList, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTaskStore } from "@/store/use-task-store"

export function EmptyState({ archive }: { archive?: boolean }) {
  const { setIsCreateModalOpen } = useTaskStore()

  return (
    <div className="relative flex flex-col items-center justify-center overflow-hidden rounded-[var(--radius-control)] border-2 border-dashed border-neutral-200 bg-white py-20 ">
      <div className="glow-blob -top-10 left-1/2 h-40 w-72 -translate-x-1/2 animate-pulse-glow bg-indigo-400/10 " />
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", damping: 15 }}
        className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-[var(--radius-control)] bg-neutral-100 shadow-inner"
      >
        <ClipboardList className="h-8 w-8 text-indigo-400 " />
      </motion.div>
      <h3 className="text-base font-bold tracking-tight text-neutral-900 ">
        {archive ? "No completed tasks" : "No tasks yet"}
      </h3>
      <p className="mt-1 max-w-xs text-center text-sm text-neutral-500 ">
        {archive ? "Complete a task and it will appear here." : "Create your first task to get started."}
      </p>
      {!archive && (
        <Button onClick={() => setIsCreateModalOpen(true)} className="mt-5 gap-2">
          <Plus className="h-4 w-4" /> Create task
        </Button>
      )}
    </div>
  )
}

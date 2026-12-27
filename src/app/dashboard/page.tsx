"use client"

import { useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import Link from "next/link"
import {
  Compass, Heart, Wallet, TrendingUp,
  CheckCircle2, Flame, ArrowUpRight, ArrowDownRight,
  Lock, Moon, Check, Calendar, Zap, Trophy,
  Dumbbell, Brain, Book, Target, Palette, Users, Sun, Coffee, Music, Code,
  Quote, ArrowRight,
} from "lucide-react"
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  ComposedChart, Area, Line, XAxis, YAxis, Tooltip, CartesianGrid,
} from "recharts"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { useNorthStarStore } from "@/store/use-north-star-store"
import { useTaskStore } from "@/store/use-task-store"
import { useHabitStore } from "@/store/use-habit-store"
import { useChallengeStore } from "@/store/use-challenge-store"
import { useFinanceStore } from "@/store/use-finance-store"
import { useSleepStore } from "@/store/use-sleep-store"
import { format } from "date-fns"
import { cn } from "@/lib/shadcn-utils"
import type { Task, HabitIcon } from "@/types"

const habitIconMap: Record<HabitIcon, typeof Heart> = {
  heart: Heart, dumbbell: Dumbbell, brain: Brain, book: Book, target: Target,
  palette: Palette, users: Users, sun: Sun, moon: Moon, coffee: Coffee, music: Music, code: Code,
}

const habitColors: Record<string, { check: string; box: string; tile: string }> = {
  health: { check: "border-rose-400 bg-rose-500 text-white", box: "border-rose-400/70", tile: "bg-rose-100 text-rose-600 " },
  fitness: { check: "border-emerald-400 bg-emerald-500 text-white", box: "border-emerald-400/70", tile: "bg-emerald-100 text-emerald-600 " },
  mindfulness: { check: "border-violet-400 bg-violet-500 text-white", box: "border-violet-400/70", tile: "bg-violet-100 text-violet-600 " },
  learning: { check: "border-blue-400 bg-blue-500 text-white", box: "border-blue-400/70", tile: "bg-blue-100 text-blue-600 " },
  productivity: { check: "border-amber-400 bg-amber-500 text-white", box: "border-amber-400/70", tile: "bg-amber-100 text-amber-600 " },
  creative: { check: "border-pink-400 bg-pink-500 text-white", box: "border-pink-400/70", tile: "bg-pink-100 text-pink-600 " },
  social: { check: "border-cyan-400 bg-cyan-500 text-white", box: "border-cyan-400/70", tile: "bg-cyan-100 text-cyan-600 " },
}

function Card({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={cn(
        "relative overflow-hidden rounded-[var(--radius-control)] border border-neutral-200 bg-white p-4 shadow-sm shadow-neutral-900/[0.03] sm:p-5",
        className
      )}
      style={{ animationDelay: `${delay * 1000}ms` }}
    >
      {children}
    </motion.div>
  )
}

function CardHeader({ icon: Icon, label, color = "text-neutral-500" }: { icon: typeof Compass; label: string; color?: string }) {
  return (
    <div className="mb-3 flex items-center gap-2.5">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-neutral-100 ">
        <Icon className={cn("h-4 w-4", color)} />
      </div>
      <h3 className="text-[13px] font-bold tracking-tight text-neutral-900 ">{label}</h3>
    </div>
  )
}

/* ── Welcome / overview hero ─────────────────────────── */
function WelcomeHero() {
  const tasks = useTaskStore((s) => s.tasks)
  const habits = useHabitStore((s) => s.habits)
  const getStreak = useHabitStore((s) => s.getStreak)
  const incomes = useFinanceStore((s) => s.incomes)
  const expenses = useFinanceStore((s) => s.expenses)

  const pending = tasks.filter((t) => !t.completed).length
  const net = incomes.reduce((s, i) => s + i.amount, 0) - expenses.reduce((s, e) => s + e.amount, 0)
  const bestStreak = habits.length ? Math.max(...habits.map((h) => getStreak(h.id))) : 0

  const hour = new Date().getHours()
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  const kpis = [
    { label: "Pending", value: String(pending), href: "/tasks" },
    { label: "Net flow", value: `₹${net.toLocaleString("en-IN")}`, href: "/networth" },
    { label: "Best streak", value: `${bestStreak}d`, href: "/habits" },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="relative overflow-hidden rounded-[var(--radius-control)] bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-500 p-5 text-white shadow-sm sm:p-6"
    >
      <div className="pointer-events-none absolute -right-12 -top-20 h-52 w-52 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-24 h-44 w-44 rounded-full bg-white/10 blur-3xl" />
      <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
            {format(new Date(), "EEEE, d MMMM")}
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl">{greeting}</h1>
          <p className="mt-1 text-sm text-white/75">
            {pending > 0
              ? `${pending} task${pending === 1 ? "" : "s"} waiting for you today.`
              : "You're all caught up — nicely done."}
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2.5 sm:flex sm:flex-wrap">
          {kpis.map((k) => (
            <Link
              key={k.label}
              href={k.href}
              className="rounded-[var(--radius-control)] bg-white/10 px-3 py-2.5 ring-1 ring-inset ring-white/20 backdrop-blur-sm transition-colors hover:bg-white/20 sm:min-w-[100px]"
            >
              <p className="text-[10px] font-medium uppercase tracking-wide text-white/70">{k.label}</p>
              <p className="mt-0.5 truncate text-lg font-bold tracking-tight tabular-nums">{k.value}</p>
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

/* ── Mission ─────────────────────────────────────────── */
function MissionSection() {
  const mission = useNorthStarStore((s) => s.mission)

  return (
    <Card delay={0.03} className="bg-gradient-to-r from-blue-50/70 to-white">
      <div className="absolute inset-y-0 left-0 w-1 bg-blue-500" />
      <div className="flex items-start gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-blue-100">
          <Quote className="h-4 w-4 text-blue-600" />
        </div>
        {mission ? (
          <p className="text-sm font-medium italic tracking-tight text-neutral-700 sm:text-[15px]">
            {mission}
          </p>
        ) : (
          <Link
            href="/north-star"
            className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-neutral-500 transition-colors hover:text-blue-600"
          >
            Set your mission in North Star <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </div>
    </Card>
  )
}

/* ── Focus Flow (urgent → medium → low) ──────────────── */
function FocusFlowSection({ className }: { className?: string }) {
  const tasks = useTaskStore((s) => s.tasks)
  const updateTask = useTaskStore((s) => s.updateTask)

  const { groups, pendingTotal, hasAnyActive } = useMemo(() => {
    const doneCount = (p: Task["priority"]) => tasks.filter((t) => t.completed && t.priority === p).length
    const active = (p: Task["priority"]) => tasks.filter((t) => !t.completed && t.priority === p)

    const doneHigh = doneCount("high")
    const doneMedium = doneCount("medium")
    const showMedium = doneHigh > 0
    const showLow = doneMedium > 0

    const high = active("high").slice(0, 3)
    const medium = active("medium").slice(0, 2)
    const low = active("low").slice(0, 3)

    const groups = [
      {
        key: "high",
        label: "Urgent",
        dot: "bg-red-500",
        box: "border-red-400 ",
        active: high,
        open: true,
        done: doneHigh,
      },
      {
        key: "medium",
        label: "Medium",
        dot: "bg-amber-500",
        box: "border-amber-400 ",
        active: medium,
        open: showMedium,
        done: doneMedium,
      },
      {
        key: "low",
        label: "Low",
        dot: "bg-sky-500",
        box: "border-sky-400 ",
        active: low,
        open: showLow,
        done: doneCount("low"),
      },
    ]

    const pendingTotal = groups.reduce((s, g) => s + (g.open ? g.active.length : 0), 0)
    const hasAnyActive = tasks.some((t) => !t.completed)

    return { groups, pendingTotal, hasAnyActive }
  }, [tasks])

  const handleComplete = (t: Task) => {
    updateTask(t.id, { completed: true, progress: 100 })
  }

  return (
    <Card delay={0.05} className={cn("overflow-visible", className)}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-amber-100 ">
            <Zap className="h-4 w-4 text-amber-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold tracking-tight text-neutral-900 ">Focus Flow</h3>
            <p className="text-[10px] text-neutral-400 ">Urgent first · finish one to unlock the next tier</p>
          </div>
        </div>
        {pendingTotal > 0 ? (
          <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-neutral-900 px-1.5 text-[10px] font-bold text-white ">
            {pendingTotal}
          </span>
        ) : (
          <CheckCircle2 className="h-4 w-4 text-green-500" />
        )}
      </div>

      {!hasAnyActive ? (
        <div className="flex flex-col items-center gap-1 py-7 text-neutral-400">
          <CheckCircle2 className="h-6 w-6" />
          <p className="text-xs">All caught up — nothing pending.</p>
          <Link href="/tasks" className="mt-1 text-[11px] font-semibold text-amber-500 hover:underline">
            Plan your next task
          </Link>
        </div>
      ) : (
        <div className="space-y-3.5">
          {groups.map((g) => (
            <div key={g.key}>
              <div className="mb-1.5 flex items-center justify-between px-0.5">
                <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400 ">
                  <span className={cn("h-1.5 w-1.5 rounded-full", g.dot)} />
                  {g.label}
                  {!g.open && <Lock className="h-3 w-3 text-neutral-300 " />}
                </span>
                {!g.open
                  ? g.active.length > 0 && (
                      <span className="text-[10px] font-medium text-neutral-300 ">
                        {g.active.length} awaiting
                      </span>
                    )
                  : g.active.length === 0 ? (
                      <span className={cn("text-[10px] font-semibold", g.done > 0 ? "text-emerald-500" : "text-neutral-300 ")}>
                        {g.done > 0 ? `\u2713 ${g.done} done` : "clear"}
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium text-neutral-400">
                        {g.done > 0 ? `${g.done}/${g.done + g.active.length} done` : `${g.active.length} left`}
                      </span>
                    )}
              </div>
              <AnimatePresence initial={false}>
                {g.open &&
                  g.active.map((t) => (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="mb-1.5 flex items-center gap-2.5 rounded-[var(--radius-control)] border border-neutral-100 bg-white px-3 py-2 .03]"
                    >
                      <button onClick={() => handleComplete(t)} className="shrink-0">
                        <span className={cn("flex h-4 w-4 items-center justify-center rounded-[var(--radius-control)] border transition-colors", g.box)} />
                      </button>
                      <button
                        onClick={() => handleComplete(t)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <p className="truncate text-sm font-medium text-neutral-900 ">{t.title}</p>
                        <div className="mt-0.5 flex items-center gap-2 text-[10px] text-neutral-400">
                          {t.project && <span className="max-w-[40%] truncate">{t.project}</span>}
                          {t.dueDate && (
                            <span className="flex shrink-0 items-center gap-0.5">
                              <Calendar className="h-2.5 w-2.5" /> {format(new Date(t.dueDate), "MMM d")}
                            </span>
                          )}
                        </div>
                      </button>
                    </motion.div>
                  ))}
              </AnimatePresence>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

/* ── Health Track (habits + sleep + challenges) ──────── */
const rowBase =
  "flex w-full items-center gap-2.5 rounded-[var(--radius-control)] border border-neutral-100 bg-white px-3 py-2 text-left transition-colors hover:bg-neutral-50 .03]"

function HabitsChallengesSection({ className }: { className?: string }) {
  const habits = useHabitStore((s) => s.habits)
  const toggleDay = useHabitStore((s) => s.toggleDay)
  const getStreak = useHabitStore((s) => s.getStreak)
  const challenges = useChallengeStore((s) => s.challenges)
  const toggleDayC = useChallengeStore((s) => s.toggleDay)
  const getProgress = useChallengeStore((s) => s.getProgress)
  const sleepEntries = useSleepStore((s) => s.entries)
  const addSleep = useSleepStore((s) => s.addEntry)
  const deleteSleep = useSleepStore((s) => s.deleteEntry)

  const today = format(new Date(), "yyyy-MM-dd")

  const displayedHabits = useMemo(() => habits.slice(0, 6), [habits])
  const todaySleep = useMemo(() => sleepEntries.find((e) => e.date === today) ?? null, [sleepEntries, today])
  const bestStreak = Math.max(...habits.map((h) => getStreak(h.id)), 0)

  const activeChallenges = useMemo(
    () =>
      challenges
        .filter((c) => c.joined)
        .map((c) => ({ challenge: c, todayDay: c.days.find((d) => d.date === today) ?? null }))
        .filter((x) => x.todayDay)
        .slice(0, 3),
    [challenges, today]
  )

  const habitDone = displayedHabits.filter((h) => h.records.find((r) => r.date === today)?.completed).length
  const challengeDone = activeChallenges.filter(({ todayDay }) => todayDay?.completed).length
  const totalItems = displayedHabits.length + 1 + activeChallenges.length
  const doneItems = habitDone + (todaySleep ? 1 : 0) + challengeDone
  const pct = totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0

  const toggleSleep = () => {
    if (todaySleep) {
      deleteSleep(todaySleep.id)
    } else {
      addSleep({ date: today, bedtime: "22:00", wakeTime: "06:00", quality: 4, notes: "" })
    }
  }

  const R = 20
  const CIRC = 2 * Math.PI * R

  return (
    <Card delay={0.1} className={cn("overflow-visible", className)}>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-pink-100 ">
            <Heart className="h-4 w-4 text-pink-500" />
          </div>
          <h3 className="text-sm font-bold tracking-tight text-neutral-900 ">Health Track</h3>
          <span className="text-[10px] text-neutral-400 ">{format(new Date(), "MMM d, yyyy")}</span>
        </div>
        {bestStreak > 0 && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-600 ">
            <Flame className="h-3 w-3" /> {bestStreak}d streak
          </span>
        )}
      </div>

      {totalItems === 0 ? (
        <Link href="/habits" className="flex flex-col items-center gap-2 py-8 text-neutral-400">
          <Zap className="h-7 w-7" />
          <p className="text-xs">Start tracking health</p>
        </Link>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3 rounded-[var(--radius-control)] border border-pink-100 bg-pink-50/60 px-3.5 py-3 ">
            <div className="relative h-12 w-12 shrink-0">
              <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
                <circle cx="24" cy="24" r={R} fill="none" strokeWidth="5" className="stroke-pink-100 " />
                <circle
                  cx="24"
                  cy="24"
                  r={R}
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  className="stroke-pink-500"
                  strokeDasharray={CIRC}
                  strokeDashoffset={CIRC * (1 - pct / 100)}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-neutral-800 ">
                {pct}%
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-neutral-900 ">Today&apos;s health</p>
              <p className="text-[11px] text-neutral-500 ">
                {doneItems} of {totalItems} done · habits, sleep &amp; challenges
              </p>
              <div className="mt-1.5 h-1.5 w-full min-w-[64px] overflow-hidden rounded-full bg-white ">
                <div className="h-full rounded-full bg-pink-500 transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>

          {displayedHabits.length > 0 && (
            <div className="mb-3">
              <div className="mb-1.5 flex items-center justify-between px-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 ">Habits</span>
                {habits.length > 6 && (
                  <Link href="/habits" className="text-[10px] font-medium text-neutral-400 hover:text-neutral-600">
                    +{habits.length - 6} more
                  </Link>
                )}
              </div>
              <div className="space-y-1.5">
                {displayedHabits.map((h) => {
                  const Icon = habitIconMap[h.icon] || Heart
                  const c = habitColors[h.category] || habitColors.health
                  const done = h.records.find((r) => r.date === today)?.completed ?? false
                  const streak = getStreak(h.id)
                  return (
                    <button key={h.id} onClick={() => toggleDay(h.id, today)} className={rowBase}>
                      <span className={cn(
                        "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border-2 transition-all",
                        done ? c.check : c.box
                      )}>
                        {done && <Check className="h-3 w-3" />}
                      </span>
                      <span className={cn("flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-control)]", c.tile)}>
                        <Icon className="h-3 w-3" />
                      </span>
                      <span className={cn("min-w-0 flex-1 truncate text-[13px] font-medium", done ? "text-neutral-400 line-through " : "text-neutral-800 ")}>
                        {h.name}
                      </span>
                      {streak > 0 && (
                        <span className="flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-amber-500">
                          <Flame className="h-3 w-3" /> {streak}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mb-3">
            <div className="mb-1.5 px-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 ">Sleep</span>
            </div>
            <button onClick={toggleSleep} className={rowBase}>
              <span className={cn(
                "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border-2 transition-all",
                todaySleep ? "border-indigo-400 bg-indigo-500 text-white" : "border-indigo-400/70"
              )}>
                {todaySleep && <Check className="h-3 w-3" />}
              </span>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-indigo-100 text-indigo-600 ">
                <Moon className="h-3 w-3" />
              </span>
              <span className={cn("min-w-0 flex-1 truncate text-[13px] font-medium", todaySleep ? "text-neutral-400 line-through " : "text-neutral-800 ")}>
                Sleep
              </span>
              <span className={cn(
                "shrink-0 rounded-full px-2 py-px text-[10px] font-semibold",
                todaySleep
                  ? "bg-indigo-100 text-indigo-600 "
                  : "bg-neutral-100 text-neutral-400 "
              )}>
                {todaySleep ? `${todaySleep.hours}h · ${todaySleep.quality}/5` : "Tap to log"}
              </span>
            </button>
          </div>

          {activeChallenges.length > 0 && (
            <div>
              <div className="mb-1.5 px-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 ">Challenges</span>
              </div>
              <div className="space-y-1.5">
                {activeChallenges.map(({ challenge: c, todayDay }) => {
                  const done = todayDay?.completed ?? false
                  const progress = getProgress(c.id)
                  return (
                    <button key={c.id} onClick={() => toggleDayC(c.id, todayDay!.day)} className={rowBase}>
                      <span className={cn(
                        "flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--radius-control)] border-2 transition-all",
                        done ? "border-rose-400 bg-rose-500 text-white" : "border-rose-400/70"
                      )}>
                        {done && <Check className="h-3 w-3" />}
                      </span>
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-pink-100 text-pink-600 ">
                        <Trophy className="h-3 w-3" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-[13px] font-medium", done ? "text-neutral-400 line-through " : "text-neutral-800 ")}>
                          {c.title}
                        </span>
                        <span className="mt-1 block h-1 w-full min-w-[48px] overflow-hidden rounded-full bg-neutral-100 ">
                          <span className="block h-full rounded-full bg-rose-500 transition-all" style={{ width: `${progress}%` }} />
                        </span>
                      </span>
                      <span className="shrink-0 text-[10px] font-bold text-neutral-400 ">
                        Day {todayDay!.day} · {progress}%
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  )
}

/* ── Cash Flow ───────────────────────────────────────── */
function FinanceSection({ className }: { className?: string }) {
  const incomes = useFinanceStore((s) => s.incomes)
  const expenses = useFinanceStore((s) => s.expenses)

  const { totalIncome, totalExpenses, net, changePct, monthlyData, recentExpenses } = useMemo(() => {
    const ti = incomes.reduce((s, i) => s + i.amount, 0)
    const te = expenses.reduce((s, e) => s + e.amount, 0)
    const n = ti - te

    const monthMap: Record<string, { income: number; expense: number }> = {}
    for (const i of incomes) {
      const m = i.date.slice(0, 7)
      if (!monthMap[m]) monthMap[m] = { income: 0, expense: 0 }
      monthMap[m].income += i.amount
    }
    for (const e of expenses) {
      const m = e.date.slice(0, 7)
      if (!monthMap[m]) monthMap[m] = { income: 0, expense: 0 }
      monthMap[m].expense += e.amount
    }
    const entries = Object.entries(monthMap).sort(([a], [b]) => a.localeCompare(b))
    const md = entries.slice(-6).map(([month, v]) => ({
      month: month.slice(5),
      income: v.income,
      expense: v.expense,
      net: v.income - v.expense,
    }))

    let cp = 0
    if (md.length >= 2) {
      const prev = md[md.length - 2].net
      const cur = md[md.length - 1].net
      if (prev !== 0) cp = Math.round(((cur - prev) / Math.abs(prev)) * 100)
    }

    const re = [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)

    return { totalIncome: ti, totalExpenses: te, net: n, changePct: cp, monthlyData: md, recentExpenses: re }
  }, [incomes, expenses])

  const isPositive = net >= 0

  return (
    <Card delay={0.15} className={cn("overflow-hidden", className)}>
      <CardHeader icon={Wallet} label="Cash Flow" color="text-green-600 " />
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className={cn("text-2xl font-bold tracking-tight", isPositive ? "text-neutral-900 " : "text-rose-500 ")}>
          {isPositive ? "+" : "−"}₹{Math.abs(net).toLocaleString("en-IN")}
        </span>
        {monthlyData.length >= 2 && (
          <span
            className={cn(
              "flex h-6 items-center gap-1 rounded-full px-2 text-[11px] font-bold",
              changePct >= 0
                ? "bg-green-100 text-green-700 "
                : "bg-rose-100 text-rose-600 "
            )}
          >
            {changePct >= 0 ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {Math.abs(changePct)}% vs last month
          </span>
        )}
      </div>

      <div className="mt-3 mb-4 grid grid-cols-2 gap-2.5">
        <div className="rounded-[var(--radius-control)] border border-neutral-100 bg-neutral-50/60 p-3 ">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-neutral-400">
            <ArrowUpRight className="h-3 w-3 text-green-500" /> Income
          </div>
          <p className="mt-1 truncate text-sm font-bold text-neutral-900 ">₹{totalIncome.toLocaleString("en-IN")}</p>
        </div>
        <div className="rounded-[var(--radius-control)] border border-neutral-100 bg-neutral-50/60 p-3 ">
          <div className="flex items-center gap-1.5 text-[10px] font-medium text-neutral-400">
            <ArrowDownRight className="h-3 w-3 text-rose-500" /> Expenses
          </div>
          <p className="mt-1 truncate text-sm font-bold text-neutral-900 ">₹{totalExpenses.toLocaleString("en-IN")}</p>
        </div>
      </div>

      {monthlyData.length > 0 ? (
        <>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyData} margin={{ top: 6, right: 4, left: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="cf-income" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--v2-green)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="var(--v2-green)" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="cf-expense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--v2-red)" stopOpacity={0.26} />
                    <stop offset="100%" stopColor="var(--v2-red)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--text-muted)" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ borderRadius: "var(--radius-control)", border: "1px solid var(--border)", fontSize: 12, boxShadow: "var(--shadow-floating)" }}
                  formatter={(value) => `₹${Number(value ?? 0).toLocaleString("en-IN")}`}
                  cursor={{ stroke: "var(--text-muted)", strokeDasharray: "3 3" }}
                />
                <Area type="monotone" dataKey="expense" name="Expense" stroke="var(--v2-red)" strokeWidth={2} fill="url(#cf-expense)" dot={false} activeDot={{ r: 3 }} />
                <Area type="monotone" dataKey="income" name="Income" stroke="var(--v2-green)" strokeWidth={2} fill="url(#cf-income)" dot={false} activeDot={{ r: 3 }} />
                <Line type="monotone" dataKey="net" name="Net" stroke="var(--text-muted)" strokeWidth={2.5} strokeDasharray="4 3" dot={false} activeDot={{ r: 4 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-1 flex items-center gap-3 text-[10px] text-neutral-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-green-500" /> Income
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Expenses
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full bg-neutral-400" /> Net
            </span>
          </div>
        </>
      ) : (
        <p className="py-6 text-center text-xs text-neutral-400">No transactions yet.</p>
      )}

      {recentExpenses.length > 0 && (
        <div className="mt-3 space-y-1">
          <span className="text-[10px] font-medium text-neutral-400">Recent</span>
          {recentExpenses.map((e) => (
            <div key={e.id} className="flex items-center justify-between rounded-[var(--radius-control)] px-2 py-1.5 transition-colors hover:bg-neutral-50">
              <span className="text-xs text-neutral-600 truncate ">{e.description}</span>
              <span className="text-xs font-medium text-neutral-600 shrink-0 ml-2 ">-₹{e.amount.toLocaleString("en-IN")}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}

/* ── Investments ─────────────────────────────────────── */
const investmentGrads: Record<string, { grad: string; solid: string }> = {
  Stocks: { grad: "url(#inv-stocks)", solid: "var(--series-1)" },
  "Mutual Funds": { grad: "url(#inv-mf)", solid: "var(--tone-violet)" },
  SIPs: { grad: "url(#inv-sip)", solid: "var(--v2-green)" },
}

function InvestmentsSection({ className }: { className?: string }) {
  const sips = useFinanceStore((s) => s.sips)
  const stocks = useFinanceStore((s) => s.stocks)
  const mutualFunds = useFinanceStore((s) => s.mutualFunds)

  const { totalCurrent, investedTotal, totalGain, totalGainPct, allocationData } = useMemo(() => {
    const sipInv = sips.reduce((s, i) => s + i.investedAmount, 0)
    const sipCur = sips.reduce((s, i) => s + i.currentValue, 0)
    const stockInv = stocks.reduce((s, i) => s + i.buyPrice * i.quantity, 0)
    const stockCur = stocks.reduce((s, i) => s + i.currentPrice * i.quantity, 0)
    const mfInv = mutualFunds.reduce((s, i) => s + i.investedAmount, 0)
    const mfCur = mutualFunds.reduce((s, i) => s + i.currentValue, 0)

    const ti = sipInv + stockInv + mfInv
    const tc = sipCur + stockCur + mfCur
    const tg = tc - ti
    const tp = ti > 0 ? Math.round((tg / ti) * 100) : 0

    const alloc = [
      { name: "Stocks", value: stockCur, invested: stockInv, color: "var(--series-1)" },
      { name: "Mutual Funds", value: mfCur, invested: mfInv, color: "var(--tone-violet)" },
      { name: "SIPs", value: sipCur, invested: sipInv, color: "var(--v2-green)" },
    ].filter((d) => d.value > 0)

    return { totalCurrent: tc, investedTotal: ti, totalGain: tg, totalGainPct: tp, allocationData: alloc }
  }, [sips, stocks, mutualFunds])

  const isGain = totalGain >= 0
  const topMovers = useMemo(() =>
    stocks.slice(0, 3).map((s) => ({
      name: s.name,
      change: (s.currentPrice - s.buyPrice) * s.quantity,
      inv: s.buyPrice * s.quantity,
      pct: s.buyPrice > 0 ? Math.round(((s.currentPrice - s.buyPrice) / s.buyPrice) * 100) : 0,
    })),
  [stocks])

  return (
    <Card delay={0.2} className={cn("overflow-hidden", className)}>
      <CardHeader icon={TrendingUp} label="Investments" color="text-violet-600 " />

      {allocationData.length === 0 ? (
        <div className="flex flex-col items-center gap-1 py-7 text-neutral-400">
          <TrendingUp className="h-6 w-6" />
          <p className="text-xs">No investments yet.</p>
          <Link href="/networth" className="mt-1 text-[11px] font-semibold text-violet-500 hover:underline">
            Add your first holding
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <defs>
                    <linearGradient id="inv-stocks" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--tone-sky)" />
                      <stop offset="100%" stopColor="var(--link-accent)" />
                    </linearGradient>
                    <linearGradient id="inv-mf" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--tone-violet)" />
                      <stop offset="100%" stopColor="var(--tone-violet)" />
                    </linearGradient>
                    <linearGradient id="inv-sip" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="var(--v2-green)" />
                      <stop offset="100%" stopColor="var(--v2-green)" />
                    </linearGradient>
                  </defs>
                  <Pie
                    data={allocationData}
                    cx="50%"
                    cy="50%"
                    innerRadius="58%"
                    outerRadius="98%"
                    dataKey="value"
                    stroke="none"
                    paddingAngle={4}
                    cornerRadius={6}
                  >
                    {allocationData.map((entry, i) => (
                      <Cell key={i} fill={investmentGrads[entry.name]?.grad ?? entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: "var(--radius-control)", border: "1px solid var(--border)", fontSize: 12, boxShadow: "var(--shadow-floating)" }}
                    formatter={(value) => `₹${Number(value ?? 0).toLocaleString("en-IN")}`}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[8px] font-medium text-neutral-400 sm:text-[9px]">Total</span>
                <span className="text-[11px] font-bold text-neutral-900 sm:text-sm">₹{(totalCurrent / 1000).toFixed(1)}k</span>
                <span className={cn("flex items-center gap-0.5 rounded-full px-1 text-[8px] font-bold sm:text-[9px]", isGain ? "text-green-600 " : "text-rose-500 ")}>
                  {isGain ? "+" : "−"}{Math.abs(totalGainPct)}%
                </span>
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("text-xl font-bold tracking-tight sm:text-2xl", isGain ? "text-neutral-900 " : "text-rose-500 ")}>
                  {isGain ? "+" : "−"}₹{Math.abs(totalGain).toLocaleString("en-IN")}
                </span>
                <span
                  className={cn(
                    "flex h-6 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-bold",
                    isGain
                      ? "bg-green-100 text-green-700 "
                      : "bg-rose-100 text-rose-600 "
                  )}
                >
                  {isGain ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {Math.abs(totalGainPct)}%
                </span>
              </div>
              <p className="mt-1.5 text-[11px] text-neutral-400">
                invested ₹{investedTotal.toLocaleString("en-IN")} · worth ₹{totalCurrent.toLocaleString("en-IN")}
              </p>
              <div className="mt-2 flex items-center gap-1.5">
                {allocationData.map((d) => (
                  <span key={d.name} className="flex h-2 flex-1 overflow-hidden rounded-full bg-neutral-100 ">
                    <span className="h-full rounded-full" style={{ width: `${totalCurrent > 0 ? (d.value / totalCurrent) * 100 : 0}%`, backgroundColor: d.color }} />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            {allocationData.map((d) => {
              const pct = totalCurrent > 0 ? Math.round((d.value / totalCurrent) * 100) : 0
              const dGain = d.value - d.invested
              return (
                <div key={d.name}>
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 font-medium text-neutral-600 ">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.color }} />
                      {d.name}
                    </span>
                    <span className="flex items-center gap-2">
                      <span className="text-neutral-400">₹{(d.value / 1000).toFixed(1)}k</span>
                      <span className={cn("rounded-full px-1.5 py-px text-[10px] font-bold", dGain >= 0 ? "bg-green-100 text-green-700 " : "bg-rose-100 text-rose-600 ")}>
                        {dGain >= 0 ? "+" : "−"}{Math.abs(Math.round((dGain / (d.invested || 1)) * 100))}%
                      </span>
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 ">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, background: investmentGrads[d.name]?.grad ?? d.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {topMovers.length > 0 && (
            <div className="mt-4">
              <span className="mb-1.5 block px-0.5 text-[10px] font-medium text-neutral-400">Top Stocks</span>
              <div className="space-y-1">
                {topMovers.map((s) => (
                  <div key={s.name} className="flex items-center justify-between rounded-[var(--radius-control)] px-2 py-1.5 transition-colors hover:bg-neutral-50">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-neutral-700 ">{s.name}</p>
                      <p className="text-[10px] text-neutral-400">₹{s.inv.toLocaleString("en-IN")} invested</p>
                    </div>
                    <span className={cn("ml-2 shrink-0 rounded-[var(--radius-control)] px-1.5 py-0.5 text-[10px] font-bold", s.pct >= 0 ? "bg-green-100 text-green-700 " : "bg-rose-100 text-rose-600 ")}>
                      {s.pct >= 0 ? "+" : "−"}{Math.abs(s.pct)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  )
}

/* ── Page ────────────────────────────────────────────── */
export default function DashboardPage() {
  return (
    <DashboardShell>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full space-y-4 sm:space-y-5"
      >
        <WelcomeHero />

        <MissionSection />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5 xl:gap-5">
          <FocusFlowSection className="lg:col-span-2" />
          <HabitsChallengesSection className="lg:col-span-3" />
          <FinanceSection className="lg:col-span-3" />
          <InvestmentsSection className="lg:col-span-2" />
        </div>
      </motion.div>
    </DashboardShell>
  )
}
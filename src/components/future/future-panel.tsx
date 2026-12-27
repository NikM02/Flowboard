"use client"

import { useState, useMemo, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts"
import {
  TrendingUp, Target, CheckCircle2, Brain, Wallet,
  Plus, Sparkles, ArrowUp, ArrowDown, Minus,
} from "lucide-react"
import { cn } from "@/lib/shadcn-utils"
import {
  ChartTooltip,
  CHART_AXIS_STYLES, CHART_CURSOR_STYLES,
} from "@/components/charts/chart-components"
import { format, startOfMonth, endOfMonth, subMonths, startOfQuarter, endOfQuarter, subQuarters, startOfYear, endOfYear, subYears, parseISO } from "date-fns"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select"
import { useTaskStore } from "@/store/use-task-store"
import { useHabitStore } from "@/store/use-habit-store"
import { useChallengeStore } from "@/store/use-challenge-store"
import { useDopamineStore } from "@/store/use-dopamine-store"
import { useSkillStore } from "@/store/use-skill-store"
import { useFinanceStore } from "@/store/use-finance-store"
import type { GrowthPeriod, GrowthCategory } from "@/types"

const categoryConfig: Record<GrowthCategory, { label: string; icon: typeof Brain; color: string; hex: string; soft: string }> = {
  tasks: { label: "Tasks", icon: CheckCircle2, color: "bg-blue-500", hex: "var(--series-1)", soft: "color-mix(in oklab, var(--series-1) 16%, var(--surface))" },
  habits: { label: "Habits", icon: Target, color: "bg-emerald-500", hex: "var(--v2-green)", soft: "color-mix(in oklab, var(--v2-green) 16%, var(--surface))" },
  skills: { label: "Skills", icon: Sparkles, color: "bg-violet-500", hex: "var(--tone-violet)", soft: "color-mix(in oklab, var(--tone-violet) 16%, var(--surface))" },
  dopamine: { label: "Wellness", icon: Brain, color: "bg-pink-500", hex: "var(--tone-orchid)", soft: "color-mix(in oklab, var(--tone-orchid) 16%, var(--surface))" },
  finance: { label: "Finance", icon: Wallet, color: "bg-amber-500", hex: "var(--v2-amber)", soft: "color-mix(in oklab, var(--v2-amber) 16%, var(--surface))" },
  investments: { label: "Investments", icon: TrendingUp, color: "bg-cyan-500", hex: "var(--tone-teal)", soft: "color-mix(in oklab, var(--tone-teal) 16%, var(--surface))" },
}

type PeriodMetrics = Record<GrowthCategory, { value: number; label: string }>

function getPeriodRange(period: GrowthPeriod, date: Date): { start: Date; end: Date } {
  switch (period) {
    case "monthly":
      return { start: startOfMonth(date), end: endOfMonth(date) }
    case "quarterly":
      return { start: startOfQuarter(date), end: endOfQuarter(date) }
    case "yearly":
      return { start: startOfYear(date), end: endOfYear(date) }
  }
}

function computeMetrics(period: GrowthPeriod, date: Date): PeriodMetrics {
  const range = getPeriodRange(period, date)
  const { tasks } = useTaskStore.getState()
  const { habits } = useHabitStore.getState()
  const { challenges } = useChallengeStore.getState()
  const { entries } = useDopamineStore.getState()
  const { skills } = useSkillStore.getState()
  const { incomes, expenses, sips, stocks, mutualFunds } = useFinanceStore.getState()

  const start = range.start.getTime()
  const end = range.end.getTime()
  const inRange = (ts: number) => ts >= start && ts <= end
  const dateInRange = (d: string) => { const t = parseISO(d).getTime(); return t >= start && t <= end }

  const tasksInRange = tasks.filter((t) => inRange(t.createdAt) || (t.dueDate && dateInRange(t.dueDate)))
  const tasksCompleted = tasksInRange.filter((t) => t.completed).length
  const taskScore = tasksInRange.length > 0 ? Math.round((tasksCompleted / tasksInRange.length) * 100) : 0

  const habitRecords = habits.flatMap((h) => h.records.filter((r) => dateInRange(r.date)))
  const challengeDays = challenges.flatMap((c) => c.days.filter((d) => dateInRange(d.date)))
  const habitTotal = habitRecords.length + challengeDays.length
  const habitCompleted = habitRecords.filter((r) => r.completed).length + challengeDays.filter((d) => d.completed).length
  const habitScore = habitTotal > 0 ? Math.round((habitCompleted / habitTotal) * 100) : 0

  const skillsInRange = skills.filter((s) => dateInRange(s.startDate) || dateInRange(s.endDate))
  const skillsCompleted = skillsInRange.filter((s) => s.completed).length
  const avgSkillProgress = skillsInRange.length > 0
    ? Math.round(skillsInRange.reduce((s, sk) => s + sk.progress, 0) / skillsInRange.length) : 0

  const entriesInRange = entries.filter((e) => dateInRange(e.date))
  const checkInCount = entriesInRange.length

  const incomeInRange = incomes.filter((i) => dateInRange(i.date)).reduce((s, i) => s + i.amount, 0)
  const expensesInRange = expenses.filter((e) => dateInRange(e.date)).reduce((s, e) => s + e.amount, 0)
  const netCashFlow = incomeInRange - expensesInRange
  const totalInvested = sips.reduce((s, si) => s + si.investedAmount, 0) + stocks.reduce((s, st) => s + st.buyPrice * st.quantity, 0) + mutualFunds.reduce((s, mf) => s + mf.investedAmount, 0)
  const totalCurrent = sips.reduce((s, si) => s + si.currentValue, 0) + stocks.reduce((s, st) => s + st.currentPrice * st.quantity, 0) + mutualFunds.reduce((s, mf) => s + mf.currentValue, 0)
  const gainPct = totalInvested > 0 ? Math.round(((totalCurrent - totalInvested) / totalInvested) * 100) : 0
  const hasFinanceData = incomes.length > 0 || expenses.length > 0 || sips.length > 0 || stocks.length > 0 || mutualFunds.length > 0
  const financeValue = hasFinanceData ? Math.min(100, Math.max(0, 50 + gainPct + Math.round(netCashFlow / 1000))) : 0
  const hasInvestments = (sips.length + stocks.length + mutualFunds.length) > 0
  const investmentsValue = hasInvestments && totalInvested > 0 ? Math.min(100, Math.max(0, 50 + gainPct)) : 0
  const investmentsLabel = hasInvestments ? (totalInvested>0 ? `+${gainPct}%` : "No positions") : "No data"

  return {
    tasks: { value: taskScore, label: `${tasksCompleted}/${tasksInRange.length} done` },
    habits: { value: habitScore, label: `${habitCompleted}/${habitTotal} check-ins` },
    skills: { value: avgSkillProgress, label: `${skillsCompleted} done, ${skillsInRange.length - skillsCompleted} active` },
    dopamine: { value: Math.min(100, checkInCount * 10), label: `${checkInCount} check-ins` },
    finance: { value: financeValue, label: hasFinanceData ? `₹${netCashFlow.toLocaleString()} flow` : "No data" },
    investments: { value: investmentsValue, label: investmentsLabel },
  }
}

function getPeriodLabel(period: GrowthPeriod, date: Date): string {
  switch (period) {
    case "monthly": return format(date, "MMMM yyyy")
    case "quarterly": return `Q${Math.floor(date.getMonth() / 3) + 1} ${format(date, "yyyy")}`
    case "yearly": return format(date, "yyyy")
  }
}

function getPreviousDate(period: GrowthPeriod, date: Date): Date {
  switch (period) {
    case "monthly": return subMonths(date, 1)
    case "quarterly": return subQuarters(date, 1)
    case "yearly": return subYears(date, 1)
  }
}

function SimulatorTab() {
  const [period, setPeriod] = useState<GrowthPeriod>("monthly")
  const [selectedDate, setSelectedDate] = useState(() => new Date())

  // The metrics read straight from the stores, so bump a version counter on any
  // store write to keep the charts live instead of stale until the period changes.
  const [dataVersion, setDataVersion] = useState(0)
  useEffect(() => {
    const bump = () => setDataVersion((v) => v + 1)
    const unsubs = [
      useTaskStore.subscribe(bump),
      useHabitStore.subscribe(bump),
      useChallengeStore.subscribe(bump),
      useDopamineStore.subscribe(bump),
      useSkillStore.subscribe(bump),
      useFinanceStore.subscribe(bump),
    ]
    return () => unsubs.forEach((u) => u())
  }, [])

  const currentMetrics = useMemo(() => computeMetrics(period, selectedDate), [period, selectedDate, dataVersion])
  const prevDate = getPreviousDate(period, selectedDate)
  const prevMetrics = useMemo(() => computeMetrics(period, prevDate), [period, prevDate, dataVersion])
  const currentLabel = getPeriodLabel(period, selectedDate)
  const prevLabel = getPeriodLabel(period, prevDate)

  const handlePrev = () => setSelectedDate(getPreviousDate(period, selectedDate))
  const handleNext = () => {
    switch (period) {
      case "monthly": setSelectedDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1)); break
      case "quarterly": setSelectedDate((d) => new Date(d.getFullYear(), d.getMonth() + 3, 1)); break
      case "yearly": setSelectedDate((d) => new Date(d.getFullYear() + 1, 0, 1)); break
    }
  }
  const canGoNext = () => {
    const next = (() => {
      switch (period) {
        case "monthly": return new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1)
        case "quarterly": return new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 3, 1)
        case "yearly": return new Date(selectedDate.getFullYear() + 1, 0, 1)
      }
    })()
    return next <= new Date()
  }

  const overallGrowth = useMemo(() => {
    let total = 0, count = 0
    for (const cat of Object.keys(categoryConfig) as GrowthCategory[]) {
      const curr = currentMetrics[cat].value, prev = prevMetrics[cat].value
      if (prev > 0) { total += ((curr - prev) / prev) * 100; count++ }
    }
    return count > 0 ? Math.round(total / count) : 0
  }, [currentMetrics, prevMetrics])

  // Chart data
  const radarData = useMemo(() =>
    (Object.keys(categoryConfig) as GrowthCategory[]).map((cat) => ({
      category: categoryConfig[cat].label,
      current: currentMetrics[cat].value,
      previous: prevMetrics[cat].value,
      fullMark: 100,
    })),
    [currentMetrics, prevMetrics]
  )

  const barData = useMemo(() =>
    (Object.keys(categoryConfig) as GrowthCategory[]).map((cat) => ({
      name: categoryConfig[cat].label,
      current: currentMetrics[cat].value,
      previous: prevMetrics[cat].value,
      color: categoryConfig[cat].hex,
      soft: categoryConfig[cat].soft,
    })),
    [currentMetrics, prevMetrics]
  )

  return (
    <div className="space-y-6">
      {/* Period selector + nav */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-[var(--radius-control)] bg-neutral-100 p-1 ">
          {(["monthly", "quarterly", "yearly"] as const).map((p) => (
            <button
              key={p}
              onClick={() => { setPeriod(p); setSelectedDate(new Date()) }}
              className={cn(
                "rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-medium transition-all capitalize",
                period === p
                  ? "bg-white text-neutral-900 shadow-sm "
                  : "text-neutral-500 hover:text-neutral-700"
              )}
            >{p}</button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handlePrev} className="rounded-[var(--radius-control)] px-2 py-1 text-sm text-neutral-500 hover:bg-neutral-100">&larr;</button>
          <span className="min-w-[140px] text-center text-sm font-medium text-neutral-900 ">{currentLabel}</span>
          <button onClick={handleNext} disabled={!canGoNext()} className="rounded-[var(--radius-control)] px-2 py-1 text-sm text-neutral-500 hover:bg-neutral-100 disabled:opacity-30">&rarr;</button>
        </div>
      </div>

      {/* Overall Growth Banner */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className={cn(
          "relative overflow-hidden rounded-[var(--radius-control)] border p-6 text-center",
          overallGrowth > 0
            ? "border-green-200 bg-gradient-to-br from-green-50 to-emerald-50/50 "
            : overallGrowth < 0
            ? "border-red-200 bg-gradient-to-br from-red-50 to-rose-50/50 "
            : "border-neutral-200 bg-gradient-to-br from-neutral-50 to-white "
        )}
      >
        <p className="text-xs font-medium text-neutral-500 ">Overall Growth vs {prevLabel}</p>
        <div className="mt-2 flex items-center justify-center gap-2">
          {overallGrowth > 0 ? <ArrowUp className="h-5 w-5 text-green-500" /> : overallGrowth < 0 ? <ArrowDown className="h-5 w-5 text-red-500" /> : <Minus className="h-5 w-5 text-neutral-400" />}
          <span className={cn("text-4xl font-bold tracking-tight", overallGrowth > 0 ? "text-green-600 " : overallGrowth < 0 ? "text-red-500 " : "text-neutral-600 ")}>
            {overallGrowth > 0 ? "+" : ""}{overallGrowth}%
          </span>
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Radar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="card-modern glass rounded-[var(--radius-control)] p-5"
        >
          <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 ">Growth Radar</h3>
          <p className="mt-0.5 text-[11px] text-neutral-400/70 ">Current vs Previous period</p>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="76%">
                <defs>
                  <filter id="future-radar-glow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="3.5" result="blur" />
                    <feFlood floodColor="var(--series-1)" floodOpacity="0.3" result="color" />
                    <feComposite in="color" in2="blur" operator="in" result="shadow" />
                    <feMerge>
                      <feMergeNode in="shadow" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <linearGradient id="futureRadarGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--series-1)" stopOpacity={0.55} />
                    <stop offset="50%" stopColor="var(--tone-violet)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="var(--tone-orchid)" stopOpacity={0.5} />
                  </linearGradient>
                  <linearGradient id="futureRadarPrev" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="var(--text-muted)" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="var(--neutral-6)" stopOpacity={0.15} />
                  </linearGradient>
                </defs>
                <PolarGrid stroke="var(--border)" strokeOpacity={0.6} />
                <PolarAngleAxis dataKey="category" tick={{ fontSize: 10, fill: "var(--neutral-8)", letterSpacing: "0.02em" }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Previous" dataKey="previous" stroke="var(--text-muted)" fill="url(#futureRadarPrev)" fillOpacity={0.35} strokeWidth={1.2} strokeDasharray="3 3" />
                <Radar name="Current" dataKey="current" stroke="var(--link-accent)" fill="url(#futureRadarGrad)" fillOpacity={0.7} strokeWidth={2.2} style={{ filter: "url(#future-radar-glow)" }} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-modern glass rounded-[var(--radius-control)] p-5"
        >
          <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-500 ">Category Comparison</h3>
          <p className="mt-0.5 text-[11px] text-neutral-400/70 ">Current period breakdown</p>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 16 }}>
                <defs>
                  {barData.map((entry, i) => (
                    <linearGradient key={i} id={`futureBarGrad${i}`} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor={entry.color} stopOpacity={0.45} />
                      <stop offset="100%" stopColor={entry.color} stopOpacity={1} />
                    </linearGradient>
                  ))}
                </defs>
                <XAxis type="number" domain={[0, 100]} {...CHART_AXIS_STYLES} />
                <YAxis type="category" dataKey="name" width={70} {...CHART_AXIS_STYLES} />
                <Tooltip content={<ChartTooltip formatter={(v) => `${v}%`} />} cursor={CHART_CURSOR_STYLES} />
                <Bar dataKey="previous" radius={[0, 8, 8, 0]} barSize={18} name="Previous" fill="var(--neutral-4)" />
                <Bar dataKey="current" radius={[0, 8, 8, 0]} barSize={18} name="Current" background={{ fill: "var(--surface-muted)", radius: 8 }}>
                  {barData.map((entry, i) => (
                    <Cell key={i} fill={`url(#futureBarGrad${i})`} style={{ filter: `drop-shadow(0 4px 10px ${entry.color}55)` }} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {barData.map((e) => (
              <span key={e.name} className="flex items-center gap-1.5 text-[10px] font-medium text-neutral-500 ">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: e.color, boxShadow: `0 0 6px ${e.color}88` }} />
                {e.name}
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Category Cards — compact row */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {(Object.keys(categoryConfig) as GrowthCategory[]).map((cat, i) => {
          const cfg = categoryConfig[cat]
          const Icon = cfg.icon
          const curr = currentMetrics[cat]
          const prev = prevMetrics[cat]
          const diff = curr.value - prev.value
          return (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="rounded-[var(--radius-control)] border border-neutral-200/60 bg-white p-4 "
            >
              <div className="flex items-center gap-2">
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-control)]"
                  style={{ backgroundColor: cfg.soft, color: cfg.hex }}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-semibold text-neutral-900 ">{cfg.label}</span>
              </div>
              <div className="mt-3 flex items-end justify-between">
                <span className="text-2xl font-bold text-neutral-900 ">
                  {curr.value}<span className="text-xs text-neutral-400 font-normal">%</span>
                </span>
                {diff !== 0 && (
                  <span className={cn("flex items-center gap-0.5 text-[11px] font-medium", diff > 0 ? "text-green-600" : "text-red-500")}>
                    {diff > 0 ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
                    {diff > 0 ? "+" : ""}{diff}%
                  </span>
                )}
              </div>
              <p className="mt-1 text-[11px] text-neutral-400 ">{curr.label}</p>
              <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 ">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    backgroundImage: `linear-gradient(90deg, ${cfg.hex}66, ${cfg.hex})`,
                    boxShadow: `0 0 8px ${cfg.hex}66`,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(curr.value, 100)}%` }}
                  transition={{ duration: 0.5, delay: 0.1 * i }}
                />
              </div>
            </motion.div>
          )
        })}
      </div>

    </div>
  )
}

export function FuturePanel() {
  return (
    <div>
      <AnimatePresence mode="wait">
        <motion.div
          key="simulator"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          <SimulatorTab />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

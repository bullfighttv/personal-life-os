'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import type { Tables } from '@/types/database'
import { t } from '@/lib/i18n'
import { addDaysToIso, formatIsoDateForCalendar, getYearDotsInfo, type CalendarSystem, type Language } from '@/lib/jalali'
import { WeeklyTrendChart } from './TelemetryCards'

interface GoalsAndYearProps {
  lang: Language
  calendar: CalendarSystem
  timezone: string
  wordOfYear: string
  goals: Tables<'goals'>[]
  habits: Tables<'habits'>[]
  trendData: Array<{ label: string; completed: number; planned: number }>
  onAddGoal: (goal: { title: string; parent_id: string | null; category: string }) => void
  onUpdateGoalProgress: (id: string, progress: number) => void
  onDeleteGoal: (id: string) => void
}

export function GoalsAndYear({
  lang,
  calendar,
  timezone,
  wordOfYear,
  goals,
  habits,
  trendData,
  onAddGoal,
  onUpdateGoalProgress,
  onDeleteGoal,
}: GoalsAndYearProps) {
  const copy = t(lang)
  const [title, setTitle] = useState('')
  const [parentId, setParentId] = useState<string>('')
  const [category, setCategory] = useState('core')

  const rootGoals = goals.filter((g) => !g.parent_id)
  const yearInfo = getYearDotsInfo(new Date(), calendar, timezone)

  // Collect active dates from habits so dots reflect real logged activity
  const activeDates = new Set<string>()
  for (const h of habits) {
    if (Array.isArray(h.completed_dates)) {
      for (const d of h.completed_dates) {
        if (typeof d === 'string') activeDates.add(d)
      }
    }
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onAddGoal({
      title: title.trim(),
      parent_id: parentId || null,
      category,
    })
    setTitle('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{copy.goals.title}</h2>
      </div>

      {/* Add goal bar */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="sm:col-span-2">
          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            {copy.goals.addGoal}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={copy.goals.goalPlaceholder}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            {copy.goals.parentGoal}
          </label>
          <select
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="">{copy.goals.rootGoal}</option>
            {rootGoals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.title}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {Object.entries(copy.modules.categories).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-sm font-medium shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.today.add}</span>
          </button>
        </div>
      </form>

      {/* Mind-map style goals tree */}
      <div
        className="rounded-2xl border p-6"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex flex-col items-center mb-6">
          <div
            className="w-36 h-36 rounded-full border-2 flex flex-col items-center justify-center text-center p-4"
            style={{
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--accent-soft)',
            }}
          >
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {copy.goals.centralFocus}
            </span>
            <span className="text-lg font-semibold mt-1 tabular-nums" style={{ color: 'var(--accent)' }}>
              {yearInfo.yearLabel}
            </span>
            <span className="text-xs font-mono mt-0.5" style={{ color: 'var(--text-primary)' }}>
              {wordOfYear}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {rootGoals.map((root) => {
            const children = goals.filter((g) => g.parent_id === root.id)
            return (
              <div
                key={root.id}
                className="rounded-2xl border p-4 space-y-3"
                style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs" style={{ color: 'var(--accent)' }}>
                      {copy.modules.categories[root.category as keyof typeof copy.modules.categories] || root.category}
                    </span>
                    <h3 className="text-base font-medium mt-0.5">{root.title}</h3>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-mono tabular-nums" style={{ color: 'var(--text-primary)' }}>
                      <bdi dir="ltr">{root.progress}%</bdi>
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteGoal(root.id)}
                      className="p-1 rounded-md"
                      style={{ color: 'var(--text-muted)' }}
                      aria-label="Delete goal"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={root.progress}
                  onChange={(e) => onUpdateGoalProgress(root.id, Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer"
                />

                {children.length > 0 && (
                  <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                    {children.map((child) => (
                      <div key={child.id} className="flex items-center justify-between gap-3 text-sm">
                        <span className="truncate" style={{ color: 'var(--text-secondary)' }}>
                          {child.title}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={10}
                            value={child.progress}
                            onChange={(e) => onUpdateGoalProgress(child.id, Number(e.target.value))}
                            className="w-20 accent-amber-500 cursor-pointer"
                          />
                          <span className="text-xs font-mono tabular-nums w-9 text-end" style={{ color: 'var(--text-muted)' }}>
                            <bdi dir="ltr">{child.progress}%</bdi>
                          </span>
                          <button
                            type="button"
                            onClick={() => onDeleteGoal(child.id)}
                            style={{ color: 'var(--text-muted)' }}
                            aria-label="Delete sub-goal"
                          >
                            <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Year in dots (Yearline 2027 signature visualization) */}
      <div
        className="rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-medium">
              {copy.goals.yearDotsTitle} — <span className="tabular-nums">{yearInfo.yearLabel}</span>
            </h3>
            <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {yearInfo.dayOfYear} / {yearInfo.totalDays} ({yearInfo.percentElapsed}% {copy.goals.elapsed})
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--accent)' }}>
            {yearInfo.remainingDays} {copy.header.daysLeft}
          </span>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,minmax(12px,1fr))] gap-1.5">
          {Array.from({ length: yearInfo.totalDays }, (_, i) => {
            const iso = addDaysToIso(yearInfo.startIso, i)
            const isPast = i + 1 < yearInfo.dayOfYear
            const isToday = i + 1 === yearInfo.dayOfYear
            const hasHabit = activeDates.has(iso)
            let bg = 'var(--bg-elevated)'
            if (isToday) bg = 'var(--emerald)'
            else if (hasHabit) bg = 'var(--accent)'
            else if (isPast) bg = 'rgba(217, 165, 91, 0.32)'

            return (
              <span
                key={iso}
                title={formatIsoDateForCalendar(iso, calendar, lang, true)}
                className="w-3 h-3 rounded-[3px] block border"
                style={{
                  backgroundColor: bg,
                  borderColor: isToday ? 'var(--emerald)' : 'var(--border-hairline)',
                }}
              />
            )
          })}
        </div>
      </div>

      <WeeklyTrendChart lang={lang} data={trendData} />
    </div>
  )
}

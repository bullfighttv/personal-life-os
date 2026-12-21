'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, Plus, Repeat, Trash2 } from 'lucide-react'
import type { Tables } from '@/types/database'
import { t } from '@/lib/i18n'
import {
  addDaysToIso,
  formatIsoDateForCalendar,
  formatShortDayNumber,
  WEEKDAYS_FA,
  WEEKDAYS_EN,
  type CalendarSystem,
  type Language,
} from '@/lib/jalali'

interface WeeklyPlannerProps {
  lang: Language
  calendar: CalendarSystem
  weekStart: string
  blocks: Tables<'weekly_schedules'>[]
  onWeekChange: (nextWeekStart: string) => void
  onResetWeek: () => void
  onAddBlock: (block: {
    title: string
    category: string
    day_index: number
    start_hour: number
    duration_hours: number
    is_recurring: boolean
  }) => void
  onMoveBlock: (id: string, day_index: number, start_hour: number) => void
  onDeleteBlock: (id: string) => void
}

const HOURS = Array.from({ length: 15 }, (_, i) => i + 7) // 07:00 to 21:00

const CATEGORY_DOT: Record<string, string> = {
  fitness: 'var(--emerald)',
  law: 'var(--accent)',
  content: 'var(--sky)',
  finance: '#f59e0b',
  deep_work: 'var(--accent)',
  personal: 'var(--text-secondary)',
  general: 'var(--text-secondary)',
}

export function WeeklyPlanner({
  lang,
  calendar,
  weekStart,
  blocks,
  onWeekChange,
  onResetWeek,
  onAddBlock,
  onMoveBlock,
  onDeleteBlock,
}: WeeklyPlannerProps) {
  const copy = t(lang)
  const [view, setView] = useState<'grid' | 'agenda'>('grid')
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('deep_work')
  const [dayIndex, setDayIndex] = useState(0)
  const [startHour, setStartHour] = useState(9)
  const [durationHours, setDurationHours] = useState(1.5)
  const [isRecurring, setIsRecurring] = useState(false)
  const [dragId, setDragId] = useState<string | null>(null)

  const dayNames = lang === 'fa' ? WEEKDAYS_FA : WEEKDAYS_EN

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onAddBlock({
      title: title.trim(),
      category,
      day_index: dayIndex,
      start_hour: startHour,
      duration_hours: durationHours,
      is_recurring: isRecurring,
    })
    setTitle('')
  }

  function hasConflict(block: Tables<'weekly_schedules'>) {
    return blocks.some(
      (other) =>
        other.id !== block.id &&
        other.day_index === block.day_index &&
        other.start_hour < block.start_hour + block.duration_hours &&
        other.start_hour + other.duration_hours > block.start_hour
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">{copy.weekly.title}</h2>
          <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {copy.weekly.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onWeekChange(addDaysToIso(weekStart, -7))}
            className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-sm"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          >
            <ChevronLeft className="w-4 h-4 icon-directional" strokeWidth={1.5} />
            <span>{copy.weekly.prevWeek}</span>
          </button>
          <button
            type="button"
            onClick={onResetWeek}
            className="rounded-xl border px-3 py-1.5 text-sm font-medium"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
          >
            {copy.weekly.thisWeek}
          </button>
          <button
            type="button"
            onClick={() => onWeekChange(addDaysToIso(weekStart, 7))}
            className="inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-sm"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          >
            <span>{copy.weekly.nextWeek}</span>
            <ChevronRight className="w-4 h-4 icon-directional" strokeWidth={1.5} />
          </button>

          <div
            className="inline-flex rounded-xl border p-0.5"
            style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
          >
            <button
              type="button"
              onClick={() => setView('grid')}
              className="rounded-lg px-3 py-1 text-xs font-medium"
              style={{
                backgroundColor: view === 'grid' ? 'var(--bg-elevated)' : 'transparent',
                color: view === 'grid' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {copy.weekly.gridView}
            </button>
            <button
              type="button"
              onClick={() => setView('agenda')}
              className="rounded-lg px-3 py-1 text-xs font-medium"
              style={{
                backgroundColor: view === 'agenda' ? 'var(--bg-elevated)' : 'transparent',
                color: view === 'agenda' ? 'var(--text-primary)' : 'var(--text-secondary)',
              }}
            >
              {copy.weekly.agendaView}
            </button>
          </div>
        </div>
      </div>

      {/* Add block form */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="lg:col-span-2">
          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            {copy.weekly.blockTitle}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={copy.weekly.blockTitle}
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
            {copy.weekly.day}
          </label>
          <select
            value={dayIndex}
            onChange={(e) => setDayIndex(Number(e.target.value))}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {dayNames.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              {copy.weekly.startHour}
            </label>
            <input
              type="number"
              min={6}
              max={22}
              step={0.5}
              value={startHour}
              onChange={(e) => setStartHour(Number(e.target.value))}
              className="w-full rounded-xl border px-2.5 py-2 text-sm tabular-nums outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
          <div>
            <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
              {copy.weekly.durationHours}
            </label>
            <input
              type="number"
              min={0.5}
              max={8}
              step={0.5}
              value={durationHours}
              onChange={(e) => setDurationHours(Number(e.target.value))}
              className="w-full rounded-xl border px-2.5 py-2 text-sm tabular-nums outline-none"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            {copy.upcoming.category}
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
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
        </div>

        <div className="flex items-center justify-between gap-2">
          <label className="inline-flex items-center gap-1.5 text-xs cursor-pointer" style={{ color: 'var(--text-secondary)' }}>
            <input
              type="checkbox"
              checked={isRecurring}
              onChange={(e) => setIsRecurring(e.target.checked)}
              className="accent-amber-500"
            />
            <span>{copy.weekly.recurringWeekly}</span>
          </label>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            <span>{copy.today.add}</span>
          </button>
        </div>
      </form>

      {view === 'agenda' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dayNames.map((dayName, dIdx) => {
            const iso = addDaysToIso(weekStart, dIdx)
            const dayBlocks = blocks
              .filter((b) => b.day_index === dIdx)
              .sort((a, b) => a.start_hour - b.start_hour)
            return (
              <div
                key={dayName}
                className="rounded-2xl border p-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-sm">{dayName}</span>
                  <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatIsoDateForCalendar(iso, calendar, lang)}
                  </span>
                </div>
                {dayBlocks.length === 0 ? (
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    —
                  </p>
                ) : (
                  <div className="space-y-2">
                    {dayBlocks.map((b) => (
                      <div
                        key={b.id}
                        className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: hasConflict(b) ? 'var(--danger)' : 'var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: CATEGORY_DOT[b.category] || 'var(--accent)' }}
                          />
                          <div className="min-w-0">
                            <p className="text-sm truncate">{b.title}</p>
                            <p className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                              <bdi dir="ltr">
                                {String(Math.floor(b.start_hour)).padStart(2, '0')}:00 · {b.duration_hours}h
                              </bdi>
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteBlock(b.id)}
                          className="p-1 rounded-md"
                          style={{ color: 'var(--text-muted)' }}
                          aria-label="Delete block"
                        >
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <div
          className="rounded-2xl border overflow-x-auto"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="min-w-[820px]">
            {/* Day headers */}
            <div
              className="grid grid-cols-8 border-b"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="p-3 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                {formatIsoDateForCalendar(weekStart, calendar, lang)}
              </div>
              {dayNames.map((name, idx) => {
                const iso = addDaysToIso(weekStart, idx)
                return (
                  <div
                    key={name}
                    className="p-3 border-s text-start"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    <p className="text-xs font-medium">{name}</p>
                    <p className="text-xs tabular-nums mt-0.5" style={{ color: 'var(--text-muted)' }}>
                      {formatShortDayNumber(iso, calendar)}
                    </p>
                  </div>
                )
              })}
            </div>

            {/* Hour rows */}
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-8 border-b last:border-b-0 min-h-[52px]"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                <div
                  className="px-3 py-2 text-xs font-mono tabular-nums flex items-start"
                  style={{ color: 'var(--text-muted)' }}
                >
                  <bdi dir="ltr">{String(hour).padStart(2, '0')}:00</bdi>
                </div>

                {dayNames.map((_, dIdx) => {
                  const slotBlocks = blocks.filter(
                    (b) => b.day_index === dIdx && Math.floor(b.start_hour) === hour
                  )
                  return (
                    <div
                      key={dIdx}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragId) {
                          onMoveBlock(dragId, dIdx, hour)
                          setDragId(null)
                        }
                      }}
                      onClick={() => {
                        setDayIndex(dIdx)
                        setStartHour(hour)
                      }}
                      className="p-1 border-s transition-colors cursor-pointer hover:bg-white/[0.02] space-y-1"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      {slotBlocks.map((b) => (
                        <div
                          key={b.id}
                          draggable
                          onDragStart={() => setDragId(b.id)}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded-lg border px-2 py-1.5 text-xs cursor-grab active:cursor-grabbing group"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: hasConflict(b) ? 'var(--danger)' : 'var(--border-strong)',
                          }}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <span
                                className="w-1.5 h-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: CATEGORY_DOT[b.category] || 'var(--accent)' }}
                              />
                              <span className="truncate font-medium">{b.title}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => onDeleteBlock(b.id)}
                              className="opacity-60 hover:opacity-100"
                              style={{ color: 'var(--text-muted)' }}
                              aria-label="Remove block"
                            >
                              <Trash2 className="w-3 h-3" strokeWidth={1.5} />
                            </button>
                          </div>
                          <div className="flex items-center justify-between mt-1 text-[11px]" style={{ color: 'var(--text-muted)' }}>
                            <span className="font-mono tabular-nums">
                              <bdi dir="ltr">{b.duration_hours}h</bdi>
                            </span>
                            {b.is_recurring && <Repeat className="w-3 h-3" strokeWidth={1.5} />}
                          </div>
                        </div>
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

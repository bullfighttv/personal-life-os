'use client'

import { useState } from 'react'
import { BookOpen, Dumbbell, Plus, Trash2, Video, Wallet } from 'lucide-react'
import type { Tables } from '@/types/database'
import { t } from '@/lib/i18n'
import { formatIsoDateForCalendar, type CalendarSystem, type Language } from '@/lib/jalali'

type ModuleSlug = 'fitness' | 'law' | 'content' | 'finance'

interface ModulesWorkspaceProps {
  lang: Language
  calendar: CalendarSystem
  entries: Tables<'module_entries'>[]
  onAddEntry: (entry: {
    module_slug: ModuleSlug
    title: string
    status: string
    metric_value: number | null
    metric_unit: string | null
  }) => void
  onDeleteEntry: (id: string) => void
}

const MODULE_META: Array<{
  slug: ModuleSlug
  icon: typeof Dumbbell
  defaultUnit: string
  statuses: string[]
}> = [
  { slug: 'fitness', icon: Dumbbell, defaultUnit: 'min', statuses: ['planned', 'completed'] },
  { slug: 'law', icon: BookOpen, defaultUnit: 'hrs', statuses: ['reading', 'in_progress', 'reviewed'] },
  { slug: 'content', icon: Video, defaultUnit: 'sec', statuses: ['idea', 'script', 'filming', 'published'] },
  { slug: 'finance', icon: Wallet, defaultUnit: 'IRR', statuses: ['income', 'expense', 'saving'] },
]

const STATUS_LABELS: Record<string, { fa: string; en: string }> = {
  planned: { fa: 'برنامه‌ریزی‌شده', en: 'Planned' },
  completed: { fa: 'انجام‌شده', en: 'Completed' },
  reading: { fa: 'در حال مطالعه', en: 'Reading' },
  in_progress: { fa: 'در حال انجام', en: 'In Progress' },
  reviewed: { fa: 'مرور شده', en: 'Reviewed' },
  idea: { fa: 'ایده', en: 'Idea' },
  script: { fa: 'سناریو', en: 'Script' },
  filming: { fa: 'در حال ضبط', en: 'Filming' },
  published: { fa: 'منتشرشده', en: 'Published' },
  income: { fa: 'درآمد / ذخیره', en: 'Income' },
  expense: { fa: 'هزینه', en: 'Expense' },
  saving: { fa: 'پس‌انداز', en: 'Saving' },
}

export function ModulesWorkspace({
  lang,
  calendar,
  entries,
  onAddEntry,
  onDeleteEntry,
}: ModulesWorkspaceProps) {
  const copy = t(lang)
  const [activeSlug, setActiveSlug] = useState<ModuleSlug>('fitness')
  const [title, setTitle] = useState('')
  const [metricValue, setMetricValue] = useState('')
  const [metricUnit, setMetricUnit] = useState('min')
  const [status, setStatus] = useState('completed')

  const currentMeta = MODULE_META.find((m) => m.slug === activeSlug)!
  const filtered = entries.filter((e) => e.module_slug === activeSlug)

  function switchModule(slug: ModuleSlug) {
    setActiveSlug(slug)
    const meta = MODULE_META.find((m) => m.slug === slug)!
    setMetricUnit(meta.defaultUnit)
    setStatus(meta.statuses[0])
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    onAddEntry({
      module_slug: activeSlug,
      title: title.trim(),
      status,
      metric_value: metricValue ? Number(metricValue) : null,
      metric_unit: metricUnit.trim() || null,
    })
    setTitle('')
    setMetricValue('')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">{copy.modules.title}</h2>
        <p className="text-sm mt-0.5" style={{ color: 'var(--text-secondary)' }}>
          {copy.modules.subtitle}
        </p>
      </div>

      {/* Module selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {MODULE_META.map((m) => {
          const Icon = m.icon
          const count = entries.filter((e) => e.module_slug === m.slug).length
          const isActive = m.slug === activeSlug
          return (
            <button
              key={m.slug}
              type="button"
              onClick={() => switchModule(m.slug)}
              className="rounded-2xl border p-4 text-start transition-colors"
              style={{
                backgroundColor: isActive ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                borderColor: isActive ? 'var(--accent)' : 'var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between">
                <Icon
                  className="w-4 h-4"
                  style={{ color: isActive ? 'var(--accent)' : 'var(--text-secondary)' }}
                  strokeWidth={1.5}
                />
                <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {count}
                </span>
              </div>
              <p className="text-sm font-medium mt-3">{copy.modules[m.slug]}</p>
            </button>
          )
        })}
      </div>

      {/* Add entry form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="sm:col-span-2">
          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            {copy.modules.entryTitle}
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={copy.modules.entryTitle}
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
            {copy.modules.metricValue}
          </label>
          <input
            type="number"
            step="any"
            value={metricValue}
            onChange={(e) => setMetricValue(e.target.value)}
            placeholder="0"
            className="w-full rounded-xl border px-3 py-2 text-sm tabular-nums outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
            {copy.modules.statusLabel}
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            {currentMeta.statuses.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]?.[lang] ?? s}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          <span>{copy.today.add}</span>
        </button>
      </form>

      {/* Entries list */}
      <div
        className="rounded-2xl border divide-y"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        {filtered.length === 0 ? (
          <p className="p-6 text-sm" style={{ color: 'var(--text-muted)' }}>
            —
          </p>
        ) : (
          filtered.map((entry) => (
            <div
              key={entry.id}
              className="px-5 py-3.5 flex items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{entry.title}</p>
                <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {formatIsoDateForCalendar(entry.entry_date, calendar, lang)} ·{' '}
                  {STATUS_LABELS[entry.status]?.[lang] ?? entry.status}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {entry.metric_value !== null && (
                  <span className="text-sm font-mono tabular-nums" style={{ color: 'var(--accent)' }}>
                    <bdi dir="ltr">
                      {Intl.NumberFormat('en-US').format(entry.metric_value)} {entry.metric_unit || ''}
                    </bdi>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteEntry(entry.id)}
                  className="p-1.5 rounded-lg"
                  style={{ color: 'var(--text-muted)' }}
                  aria-label="Delete entry"
                >
                  <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

'use client'

import { Minus, Plus } from 'lucide-react'
import { t } from '@/lib/i18n'
import type { Language } from '@/lib/jalali'

interface TodayRingProps {
  completed: number
  total: number
  lang: Language
}

export function TodayProgressRing({ completed, total, lang }: TodayRingProps) {
  const copy = t(lang)
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0
  const r = 46
  const circ = 2 * Math.PI * r
  const offset = circ - (pct / 100) * circ

  return (
    <div
      className="rounded-2xl border p-5 flex items-center justify-between gap-4"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          {copy.today.progressTitle}
        </p>
        <p className="text-3xl font-semibold tabular-nums mt-2" style={{ color: 'var(--text-primary)' }}>
          <bdi dir="ltr">{pct}%</bdi>
        </p>
        <p className="text-sm mt-1 tabular-nums" style={{ color: 'var(--text-secondary)' }}>
          {completed} {copy.today.completedOf} {total}
        </p>
      </div>

      <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
        <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90" aria-hidden="true">
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="var(--border-strong)"
            strokeWidth="8"
          />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500"
          />
        </svg>
        <span
          className="absolute text-sm font-medium font-mono tabular-nums"
          style={{ color: 'var(--text-primary)' }}
        >
          {completed}/{total}
        </span>
      </div>
    </div>
  )
}

interface WaterCardProps {
  glasses: number
  goal: number
  lang: Language
  onChange: (next: number) => void
}

export function WaterCard({ glasses, goal, lang, onChange }: WaterCardProps) {
  const copy = t(lang)
  const fillPct = Math.min(100, Math.round((glasses / Math.max(1, goal)) * 100))

  return (
    <div
      className="rounded-2xl border p-5 flex items-center justify-between gap-4"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
    >
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={() => onChange(Math.min(24, glasses + 1))}
          aria-label={copy.telemetry.tapGlass}
          className="relative w-12 h-16 rounded-b-xl rounded-t-md border overflow-hidden shrink-0 transition-transform active:scale-95"
          style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <div
            className="absolute inset-x-0 bottom-0 transition-[height] duration-300"
            style={{
              height: `${fillPct}%`,
              backgroundColor: 'var(--sky)',
              opacity: 0.72,
            }}
          />
        </button>

        <div>
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {copy.telemetry.water}
          </p>
          <p className="text-2xl font-semibold tabular-nums mt-1">
            {glasses}
            <span className="text-sm font-normal ms-1" style={{ color: 'var(--text-muted)' }}>
              / {goal} {copy.telemetry.glasses}
            </span>
          </p>
          <div className="flex items-center gap-1.5 mt-2">
            {Array.from({ length: Math.min(8, goal) }, (_, idx) => (
              <span
                key={idx}
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: idx < glasses ? 'var(--sky)' : 'var(--border-strong)',
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, glasses - 1))}
          aria-label="Decrease water"
          className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <Minus className="w-4 h-4" strokeWidth={1.5} />
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.min(24, glasses + 1))}
          aria-label="Increase water"
          className="w-8 h-8 rounded-lg border flex items-center justify-center transition-colors"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-elevated)' }}
        >
          <Plus className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  )
}

interface SleepMoveCardProps {
  sleepHours: number
  sleepGoal: number
  moveMinutes: number
  moveGoal: number
  lang: Language
  onSleepChange: (v: number) => void
  onMoveChange: (v: number) => void
}

export function SleepAndMoveCards({
  sleepHours,
  sleepGoal,
  moveMinutes,
  moveGoal,
  lang,
  onSleepChange,
  onMoveChange,
}: SleepMoveCardProps) {
  const copy = t(lang)
  const movePct = Math.min(100, Math.round((moveMinutes / Math.max(1, moveGoal)) * 100))

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div
        className="rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {copy.telemetry.sleep}
          </p>
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
            {sleepGoal} {copy.telemetry.hours}
          </span>
        </div>
        <p className="text-2xl font-semibold tabular-nums mt-2">
          {sleepHours} <span className="text-sm font-normal" style={{ color: 'var(--text-secondary)' }}>{copy.telemetry.hours}</span>
        </p>
        <div className="grid grid-cols-3 gap-1.5 mt-3">
          {[6, 6.5, 7, 7.5, 8, 8.5].map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => onSleepChange(h)}
              className="rounded-md py-1 text-xs tabular-nums border transition-colors"
              style={{
                borderColor: Math.abs(sleepHours - h) < 0.1 ? 'var(--accent)' : 'var(--border-hairline)',
                backgroundColor: Math.abs(sleepHours - h) < 0.1 ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                color: Math.abs(sleepHours - h) < 0.1 ? 'var(--accent)' : 'var(--text-secondary)',
              }}
            >
              {h}
            </button>
          ))}
        </div>
      </div>

      <div
        className="rounded-2xl border p-5"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
            {copy.telemetry.move}
          </p>
          <span className="text-xs tabular-nums" style={{ color: 'var(--emerald)' }}>
            <bdi dir="ltr">{movePct}%</bdi>
          </span>
        </div>
        <p className="text-2xl font-semibold tabular-nums mt-2">
          {moveMinutes}
          <span className="text-sm font-normal ms-1" style={{ color: 'var(--text-muted)' }}>
            / {moveGoal} {copy.telemetry.minutes}
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-1.5 mt-3">
          {[10, 20, 30].map((inc) => (
            <button
              key={inc}
              type="button"
              onClick={() => onMoveChange(Math.min(300, moveMinutes + inc))}
              className="rounded-lg border px-2 py-1 text-xs tabular-nums transition-colors"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-secondary)',
              }}
            >
              <bdi dir="ltr">+{inc}</bdi>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

interface TrendChartProps {
  lang: Language
  data: Array<{ label: string; completed: number; planned: number }>
}

export function WeeklyTrendChart({ lang, data }: TrendChartProps) {
  const copy = t(lang)
  const width = 560
  const height = 180
  const padX = 28
  const padY = 22
  const maxVal = Math.max(4, ...data.map((d) => Math.max(d.completed, d.planned)))

  const toPoints = (vals: number[]) =>
    vals.map((v, i) => {
      const x = padX + (i / Math.max(1, vals.length - 1)) * (width - padX * 2)
      const y = height - padY - (v / maxVal) * (height - padY * 2)
      return [x, y] as const
    })

  const plannedPts = toPoints(data.map((d) => d.planned))
  const completedPts = toPoints(data.map((d) => d.completed))

  const linePath = (pts: readonly (readonly [number, number])[]) =>
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')

  const areaPath = (pts: readonly (readonly [number, number])[]) => {
    if (pts.length === 0) return ''
    return `${linePath(pts)} L ${pts[pts.length - 1][0].toFixed(1)} ${height - padY} L ${pts[0][0].toFixed(1)} ${height - padY} Z`
  }

  return (
    <div
      className="rounded-2xl border p-5"
      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
    >
      <div className="flex items-center justify-between gap-4 mb-4">
        <h3 className="text-base font-medium">{copy.goals.trendTitle}</h3>
        <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--emerald)' }} />
            {copy.goals.completedSeries}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: 'var(--text-muted)' }} />
            {copy.goals.plannedSeries}
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44" role="img" aria-label={copy.goals.trendTitle}>
        {[0.25, 0.5, 0.75, 1].map((frac) => {
          const y = height - padY - frac * (height - padY * 2)
          return (
            <line
              key={frac}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="var(--border-hairline)"
              strokeDasharray="3 4"
            />
          )
        })}

        <path d={areaPath(completedPts)} fill="var(--emerald)" fillOpacity="0.12" />
        <path d={linePath(plannedPts)} fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d={linePath(completedPts)} fill="none" stroke="var(--emerald)" strokeWidth="2.2" strokeLinecap="round" />

        {completedPts.map(([x, y], i) => (
          <g key={data[i].label}>
            <circle cx={x} cy={y} r="3.5" fill="var(--bg-surface)" stroke="var(--emerald)" strokeWidth="2" />
            <text
              x={x}
              y={height - 4}
              textAnchor="middle"
              fontSize="11"
              fill="var(--text-muted)"
            >
              {data[i].label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

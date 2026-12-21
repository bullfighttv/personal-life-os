import { isLeapJalaaliYear, jalaaliMonthLength, toGregorian, toJalaali } from 'jalaali-js'

export type CalendarSystem = 'jalali' | 'gregorian'
export type Language = 'fa' | 'en'

export const JALALI_MONTHS_FA = [
  'فروردین',
  'اردیبهشت',
  'خرداد',
  'تیر',
  'مرداد',
  'شهریور',
  'مهر',
  'آبان',
  'آذر',
  'دی',
  'بهمن',
  'اسفند',
]

export const JALALI_MONTHS_EN = [
  'Farvardin',
  'Ordibehesht',
  'Khordad',
  'Tir',
  'Mordad',
  'Shahrivar',
  'Mehr',
  'Aban',
  'Azar',
  'Dey',
  'Bahman',
  'Esfand',
]

// Saturday (0) to Friday (6)
export const WEEKDAYS_FA = ['شنبه', 'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه']
export const WEEKDAYS_SHORT_FA = ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج']
export const WEEKDAYS_EN = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
export const WEEKDAYS_SHORT_EN = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export function getZonedDateParts(date: Date, timeZone: string) {
  try {
    const fmt = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      weekday: 'short',
    })
    const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]))
    const year = Number(parts.year)
    const month = Number(parts.month)
    const day = Number(parts.day)
    const hour = Number(parts.hour === '24' ? '0' : parts.hour)
    const minute = Number(parts.minute)
    const jsDayMap: Record<string, number> = {
      Sat: 0,
      Sun: 1,
      Mon: 2,
      Tue: 3,
      Wed: 4,
      Thu: 5,
      Fri: 6,
    }
    const satDayIndex = jsDayMap[parts.weekday] ?? ((date.getDay() + 1) % 7)
    return {
      year,
      month,
      day,
      hour,
      minute,
      satDayIndex,
      isoDate: `${parts.year}-${parts.month}-${parts.day}`,
    }
  } catch {
    const year = date.getUTCFullYear()
    const month = date.getUTCMonth() + 1
    const day = date.getUTCDate()
    return {
      year,
      month,
      day,
      hour: date.getUTCHours(),
      minute: date.getUTCMinutes(),
      satDayIndex: (date.getUTCDay() + 1) % 7,
      isoDate: date.toISOString().slice(0, 10),
    }
  }
}

export function getSaturdayWeekStart(date: Date, timeZone: string): string {
  const zoned = getZonedDateParts(date, timeZone)
  const utcMid = new Date(Date.UTC(zoned.year, zoned.month - 1, zoned.day))
  utcMid.setUTCDate(utcMid.getUTCDate() - zoned.satDayIndex)
  return utcMid.toISOString().slice(0, 10)
}

export function addDaysToIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d + days))
  return dt.toISOString().slice(0, 10)
}

export function formatIsoDateForCalendar(
  isoDate: string,
  calendar: CalendarSystem,
  lang: Language,
  includeWeekday = false
): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0))
  const satIdx = (dt.getUTCDay() + 1) % 7
  const weekday = lang === 'fa' ? WEEKDAYS_FA[satIdx] : WEEKDAYS_EN[satIdx]

  if (calendar === 'jalali') {
    const j = toJalaali(y, m, d)
    const monthName = lang === 'fa' ? JALALI_MONTHS_FA[j.jm - 1] : JALALI_MONTHS_EN[j.jm - 1]
    const base = `${j.jd} ${monthName} ${j.jy}`
    return includeWeekday ? (lang === 'fa' ? `${weekday}، ${base}` : `${weekday}, ${base}`) : base
  }

  const base = new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-nu-latn' : 'en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(dt)
  return includeWeekday ? `${weekday}, ${base}` : base
}

export function formatShortDayNumber(isoDate: string, calendar: CalendarSystem): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  if (calendar === 'jalali') {
    return String(toJalaali(y, m, d).jd)
  }
  return String(d)
}

export function getYearDotsInfo(date: Date, calendar: CalendarSystem, timeZone: string) {
  const zoned = getZonedDateParts(date, timeZone)
  if (calendar === 'jalali') {
    const j = toJalaali(zoned.year, zoned.month, zoned.day)
    const totalDays = isLeapJalaaliYear(j.jy) ? 366 : 365
    let dayOfYear = j.jd
    for (let m = 1; m < j.jm; m++) {
      dayOfYear += jalaaliMonthLength(j.jy, m)
    }
    const yearStartG = toGregorian(j.jy, 1, 1)
    const startIso = `${yearStartG.gy}-${String(yearStartG.gm).padStart(2, '0')}-${String(yearStartG.gd).padStart(2, '0')}`
    return {
      yearLabel: String(j.jy),
      totalDays,
      dayOfYear,
      remainingDays: Math.max(0, totalDays - dayOfYear),
      percentElapsed: Math.round((dayOfYear / totalDays) * 100),
      startIso,
      todayIso: zoned.isoDate,
    }
  }

  const isLeap = (zoned.year % 4 === 0 && zoned.year % 100 !== 0) || zoned.year % 400 === 0
  const totalDays = isLeap ? 366 : 365
  const start = Date.UTC(zoned.year, 0, 1)
  const curr = Date.UTC(zoned.year, zoned.month - 1, zoned.day)
  const dayOfYear = Math.floor((curr - start) / 86400000) + 1
  return {
    yearLabel: String(zoned.year),
    totalDays,
    dayOfYear,
    remainingDays: Math.max(0, totalDays - dayOfYear),
    percentElapsed: Math.round((dayOfYear / totalDays) * 100),
    startIso: `${zoned.year}-01-01`,
    todayIso: zoned.isoDate,
  }
}

export function formatTimeInZone(isoString: string, timeZone: string, lang: Language): string {
  try {
    return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR-u-nu-latn' : 'en-US', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(isoString))
  } catch {
    return isoString.slice(11, 16)
  }
}

export interface ParsedDumpItem {
  kind: 'task' | 'event'
  title: string
  bucket: 'morning' | 'afternoon' | 'evening' | 'backlog'
  hour: number | null
  dayOffset: number
  category: 'general' | 'fitness' | 'law' | 'content' | 'finance' | 'deep_work' | 'personal'
}

function normalizeDigits(str: string): string {
  return str
    .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
}

export function parseBrainDump(raw: string): ParsedDumpItem[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)

  return lines.map((line) => {
    const normalized = normalizeDigits(line)
    const lower = normalized.toLowerCase()

    const dayOffset = /(فردا|tomorrow)/i.test(normalized) ? 1 : 0
    let hour: number | null = null

    const timeMatch = normalized.match(/(?:ساعت\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm|صبح|عصر|شب)?/i)
    if (timeMatch) {
      let h = Number(timeMatch[1])
      const meridiem = (timeMatch[3] || '').toLowerCase()
      if ((meridiem === 'pm' || meridiem === 'عصر' || meridiem === 'شب') && h < 12) {
        h += 12
      } else if (meridiem === 'am' && h === 12) {
        h = 0
      }
      if (h >= 0 && h <= 23) hour = h
    }

    let category: ParsedDumpItem['category'] = 'general'
    if (/(gym|workout|run|باشگاه|ورزش|دویدن)/i.test(lower)) category = 'fitness'
    else if (/(law|court|case|حقوق|دادگاه|قانون|مطالعه)/i.test(lower)) category = 'law'
    else if (/(video|post|script|record|محتوا|ویدئو|فیلم|پست|سناریو)/i.test(lower)) category = 'content'
    else if (/(bank|pay|tax|invoice|بانک|پرداخت|مالی|حساب|قسط)/i.test(lower)) category = 'finance'
    else if (/(deep|focus|code|study|تمرکز|کد)/i.test(lower)) category = 'deep_work'

    let bucket: ParsedDumpItem['bucket'] = 'morning'
    if (hour !== null) {
      bucket = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'
    } else if (/(شب|evening)/i.test(lower)) {
      bucket = 'evening'
    } else if (/(عصر|بعدازظهر|afternoon)/i.test(lower)) {
      bucket = 'afternoon'
    }

    const kind: 'task' | 'event' = hour !== null ? 'event' : 'task'
    return { kind, title: line, bucket, hour, dayOffset, category }
  })
}

'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  ArrowDown,
  ArrowUp,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Globe,
  Layers,
  LayoutDashboard,
  LogIn,
  LogOut,
  Moon,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Target,
  Trash2,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { Tables } from '@/types/database'
import { createDemoState, type LifeOsState } from '@/lib/demo-data'
import { t } from '@/lib/i18n'
import {
  addDaysToIso,
  formatIsoDateForCalendar,
  formatTimeInZone,
  getSaturdayWeekStart,
  getYearDotsInfo,
  getZonedDateParts,
  parseBrainDump,
  WEEKDAYS_SHORT_EN,
  WEEKDAYS_SHORT_FA,
  type CalendarSystem,
  type Language,
} from '@/lib/jalali'
import { SleepAndMoveCards, TodayProgressRing, WaterCard } from './TelemetryCards'
import { WeeklyPlanner } from './WeeklyPlanner'
import { GoalsAndYear } from './GoalsAndYear'
import { ModulesWorkspace } from './ModulesWorkspace'

type TabKey = 'overview' | 'weekly' | 'goals' | 'modules' | 'notifications' | 'settings'
type SyncState = 'live' | 'reconnecting' | 'local'

interface LifeOsShellProps {
  userId: string | null
  userEmail: string | null
  initialState: LifeOsState
  initialTab?: string
}

const LOCAL_STORAGE_KEY = 'life_os_guest_state_v1'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function LifeOsShell({ userId, userEmail, initialState, initialTab }: LifeOsShellProps) {
  const supabase = useMemo(() => createClient(), [])
  const [state, setState] = useState<LifeOsState>(initialState)
  const [tab, setTab] = useState<TabKey>(() => {
    const valid: TabKey[] = ['overview', 'weekly', 'goals', 'modules', 'notifications', 'settings']
    return valid.includes(initialTab as TabKey) ? (initialTab as TabKey) : 'overview'
  })
  const [syncState, setSyncState] = useState<SyncState>(userId ? 'reconnecting' : 'local')
  const [showWidgetDrawer, setShowWidgetDrawer] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskBucket, setNewTaskBucket] = useState<'morning' | 'afternoon' | 'evening' | 'backlog'>('morning')
  const newTaskPriority = 'medium' as const
  const [newTaskReminder, setNewTaskReminder] = useState<string>('15')
  const [dumpText, setDumpText] = useState('')
  const [dumpMessage, setDumpMessage] = useState<string | null>(null)
  const [newHabitTitle, setNewHabitTitle] = useState('')
  const [showEventForm, setShowEventForm] = useState(false)
  const [eventTitle, setEventTitle] = useState('')
  const [eventCategory, setEventCategory] = useState('general')
  const [eventStart, setEventStart] = useState(() => {
    const d = new Date(Date.now() + 3600 * 1000)
    return d.toISOString().slice(0, 16)
  })
  const [eventEnd, setEventEnd] = useState(() => {
    const d = new Date(Date.now() + 2 * 3600 * 1000)
    return d.toISOString().slice(0, 16)
  })
  const [eventRecurrence, setEventRecurrence] = useState('none')
  const [eventReminder, setEventReminder] = useState('15')
  const [notifFilter, setNotifFilter] = useState<string>('all')
  const [weekStart, setWeekStart] = useState(() =>
    getSaturdayWeekStart(new Date(), initialState.preferences.timezone || 'Asia/Tehran')
  )
  const [pushSupported, setPushSupported] = useState(false)
  const [pushSubscribed, setPushSubscribed] = useState(false)
  const [pushStatusMsg, setPushStatusMsg] = useState<string | null>(null)
  const [settingsSavedMsg, setSettingsSavedMsg] = useState<string | null>(null)
  const [clockText, setClockText] = useState('')
  const hydratedGuestRef = useRef(false)

  const lang = (state.preferences.language === 'en' ? 'en' : 'fa') as Language
  const calendar = (state.preferences.calendar_system === 'gregorian' ? 'gregorian' : 'jalali') as CalendarSystem
  const timezone = state.preferences.timezone || 'Asia/Tehran'
  const copy = t(lang)
  const todayIso = getZonedDateParts(new Date(), timezone).isoDate
  const yearInfo = getYearDotsInfo(new Date(), calendar, timezone)

  // Hydrate guest preview state from localStorage when not signed in
  useEffect(() => {
    if (userId || hydratedGuestRef.current) return
    hydratedGuestRef.current = true
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(LOCAL_STORAGE_KEY)
        if (saved) {
          const parsed = JSON.parse(saved) as LifeOsState
          if (parsed?.preferences) setState(parsed)
        }
      } catch {
        /* ignore corrupted local preview storage */
      }
    }, 0)
    return () => window.clearTimeout(timer)
  }, [userId])

  useEffect(() => {
    if (userId || !hydratedGuestRef.current) return
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state))
    } catch {
      /* ignore quota errors */
    }
  }, [state, userId])

  // Apply lang, dir, and theme to <html>
  useEffect(() => {
    const html = document.documentElement
    html.lang = lang
    html.dir = lang === 'fa' ? 'rtl' : 'ltr'

    let resolvedTheme = state.preferences.theme
    if (resolvedTheme === 'system') {
      resolvedTheme = window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light_modern'
        : 'dark_cinematic'
    }
    html.setAttribute('data-theme', resolvedTheme === 'light_modern' ? 'light_modern' : 'dark_cinematic')
  }, [lang, state.preferences.theme])

  // Live timezone clock
  useEffect(() => {
    const tick = () => setClockText(formatTimeInZone(new Date().toISOString(), timezone, lang))
    tick()
    const id = window.setInterval(tick, 30000)
    return () => window.clearInterval(id)
  }, [timezone, lang])

  // Register Service Worker + detect Web Push availability
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return
    const supported = 'PushManager' in window && 'Notification' in window

    navigator.serviceWorker
      .register('/sw.js')
      .then(async (reg) => {
        setPushSupported(supported)
        if (supported) {
          const existing = await reg.pushManager.getSubscription()
          setPushSubscribed(Boolean(existing))
        }
      })
      .catch(() => undefined)
  }, [])

  // Reload user data from Supabase cleanly (deduplicated)
  const refreshFromCloud = useCallback(async () => {
    if (!userId) return
    const [
      profRes,
      prefRes,
      modRes,
      taskRes,
      evRes,
      wkRes,
      goalRes,
      habRes,
      dcRes,
      notifRes,
      nsRes,
      meRes,
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      supabase.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('modules').select('*').eq('user_id', userId).order('position'),
      supabase.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('events').select('*').eq('user_id', userId).order('starts_at'),
      supabase.from('weekly_schedules').select('*').eq('user_id', userId).order('start_hour'),
      supabase.from('goals').select('*').eq('user_id', userId).order('node_order'),
      supabase.from('habits').select('*').eq('user_id', userId).order('created_at'),
      supabase.from('daily_checkins').select('*').eq('user_id', userId).eq('checkin_date', todayIso).maybeSingle(),
      supabase.from('notifications').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(60),
      supabase.from('notification_settings').select('*').eq('user_id', userId).maybeSingle(),
      supabase.from('module_entries').select('*').eq('user_id', userId).order('entry_date', { ascending: false }).limit(80),
    ])

    setState((prev) => ({
      profile: profRes.data ?? prev.profile,
      preferences: prefRes.data ?? prev.preferences,
      modules: modRes.data && modRes.data.length > 0 ? modRes.data : prev.modules,
      tasks: taskRes.data ?? prev.tasks,
      events: evRes.data ?? prev.events,
      weeklySchedules: wkRes.data ?? prev.weeklySchedules,
      goals: goalRes.data ?? prev.goals,
      habits: habRes.data ?? prev.habits,
      dailyCheckin: dcRes.data ?? { ...prev.dailyCheckin, checkin_date: todayIso, user_id: userId },
      notifications: notifRes.data ?? prev.notifications,
      notificationSettings: nsRes.data ?? prev.notificationSettings,
      moduleEntries: meRes.data ?? prev.moduleEntries,
    }))
  }, [supabase, todayIso, userId])

  // Realtime subscription across tables
  useEffect(() => {
    if (!userId) return

    const channel = supabase
      .channel(`life-os-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', filter: `user_id=eq.${userId}` }, () => {
        void refreshFromCloud()
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setSyncState('live')
        else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          setSyncState('reconnecting')
        }
      })

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [refreshFromCloud, supabase, userId])

  // Update Preferences helper
  async function updatePreferences(patch: Partial<Tables<'user_preferences'>>) {
    const next = { ...state.preferences, ...patch, updated_at: new Date().toISOString() }
    setState((p) => ({ ...p, preferences: next }))
    if (userId) {
      await supabase.from('user_preferences').upsert({ ...next, user_id: userId }, { onConflict: 'user_id' })
    }
  }

  // Task operations
  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault()
    if (!newTaskTitle.trim()) return
    const nowIso = new Date().toISOString()
    const rem = newTaskReminder === 'none' ? null : Number(newTaskReminder)
    const item: Tables<'tasks'> = {
      id: crypto.randomUUID(),
      user_id: userId || 'demo-user',
      title: newTaskTitle.trim(),
      notes: null,
      bucket: newTaskBucket,
      module_slug: 'core',
      priority: newTaskPriority,
      completed: false,
      completed_at: null,
      due_at: null,
      scheduled_date: todayIso,
      reminder_minutes: rem,
      source: 'manual',
      created_at: nowIso,
      updated_at: nowIso,
    }
    setState((p) => ({ ...p, tasks: [item, ...p.tasks] }))
    setNewTaskTitle('')
    if (userId) {
      await supabase.from('tasks').insert(item)
    }
  }

  async function toggleTask(task: Tables<'tasks'>) {
    const completed = !task.completed
    const nowIso = new Date().toISOString()
    setState((p) => ({
      ...p,
      tasks: p.tasks.map((tItem) =>
        tItem.id === task.id
          ? { ...tItem, completed, completed_at: completed ? nowIso : null, updated_at: nowIso }
          : tItem
      ),
    }))
    if (userId) {
      await supabase
        .from('tasks')
        .update({ completed, completed_at: completed ? nowIso : null, updated_at: nowIso })
        .eq('id', task.id)
    }
  }

  async function deleteTask(id: string) {
    setState((p) => ({ ...p, tasks: p.tasks.filter((tItem) => tItem.id !== id) }))
    if (userId) {
      await supabase.from('tasks').delete().eq('id', id)
    }
  }

  // Brain dump sort (Yearline 2027 inspired)
  async function handleBrainDumpSort() {
    const parsed = parseBrainDump(dumpText)
    if (parsed.length === 0) return

    const nowIso = new Date().toISOString()
    const newTasks: Tables<'tasks'>[] = []
    const newEvents: Tables<'events'>[] = []

    for (const item of parsed) {
      if (item.kind === 'event' && item.hour !== null) {
        const start = new Date()
        start.setDate(start.getDate() + item.dayOffset)
        start.setHours(item.hour, 0, 0, 0)
        const end = new Date(start.getTime() + 3600 * 1000)
        newEvents.push({
          id: crypto.randomUUID(),
          user_id: userId || 'demo-user',
          title: item.title,
          description: null,
          category: item.category,
          priority: 'medium',
          starts_at: start.toISOString(),
          ends_at: end.toISOString(),
          recurrence_rule: 'none',
          reminder_minutes: state.notificationSettings.default_reminder_minutes,
          location: null,
          created_at: nowIso,
          updated_at: nowIso,
        })
      } else {
        newTasks.push({
          id: crypto.randomUUID(),
          user_id: userId || 'demo-user',
          title: item.title,
          notes: null,
          bucket: item.bucket,
          module_slug: item.category === 'general' ? 'core' : item.category,
          priority: 'medium',
          completed: false,
          completed_at: null,
          due_at: null,
          scheduled_date: addDaysToIso(todayIso, item.dayOffset),
          reminder_minutes: state.notificationSettings.default_reminder_minutes,
          source: 'brain_dump',
          created_at: nowIso,
          updated_at: nowIso,
        })
      }
    }

    setState((p) => ({
      ...p,
      tasks: [...newTasks, ...p.tasks],
      events: [...p.events, ...newEvents].sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    }))
    setDumpText('')
    setDumpMessage(`${parsed.length} ${copy.brainDump.sortedFeedback}`)

    if (userId) {
      if (newTasks.length > 0) await supabase.from('tasks').insert(newTasks)
      if (newEvents.length > 0) await supabase.from('events').insert(newEvents)
    }
  }

  // Daily check-in update
  async function updateCheckin(patch: Partial<Tables<'daily_checkins'>>) {
    const next: Tables<'daily_checkins'> = {
      ...state.dailyCheckin,
      ...patch,
      user_id: userId || 'demo-user',
      checkin_date: todayIso,
      updated_at: new Date().toISOString(),
    }
    setState((p) => ({ ...p, dailyCheckin: next }))
    if (userId) {
      await supabase
        .from('daily_checkins')
        .upsert(
          {
            user_id: userId,
            checkin_date: todayIso,
            water_glasses: next.water_glasses,
            sleep_hours: next.sleep_hours,
            move_minutes: next.move_minutes,
            mood: next.mood,
            energy: next.energy,
            reading_pages: next.reading_pages,
            updated_at: next.updated_at,
          },
          { onConflict: 'user_id,checkin_date' }
        )
    }
  }

  // Habits
  async function handleAddHabit(e: React.FormEvent) {
    e.preventDefault()
    if (!newHabitTitle.trim()) return
    const nowIso = new Date().toISOString()
    const habit: Tables<'habits'> = {
      id: crypto.randomUUID(),
      user_id: userId || 'demo-user',
      title: newHabitTitle.trim(),
      category: 'core',
      target_per_week: 7,
      completed_dates: [],
      streak: 0,
      active: true,
      created_at: nowIso,
      updated_at: nowIso,
    }
    setState((p) => ({ ...p, habits: [...p.habits, habit] }))
    setNewHabitTitle('')
    if (userId) await supabase.from('habits').insert(habit)
  }

  async function toggleHabitToday(habit: Tables<'habits'>) {
    const existing = Array.isArray(habit.completed_dates) ? (habit.completed_dates as string[]) : []
    const doneToday = existing.includes(todayIso)
    const nextDates = doneToday ? existing.filter((d) => d !== todayIso) : [...existing, todayIso]
    const nextStreak = doneToday ? Math.max(0, habit.streak - 1) : habit.streak + 1
    const nowIso = new Date().toISOString()

    setState((p) => ({
      ...p,
      habits: p.habits.map((h) =>
        h.id === habit.id ? { ...h, completed_dates: nextDates, streak: nextStreak, updated_at: nowIso } : h
      ),
    }))
    if (userId) {
      await supabase
        .from('habits')
        .update({ completed_dates: nextDates, streak: nextStreak, updated_at: nowIso })
        .eq('id', habit.id)
    }
  }

  // Upcoming Events
  async function handleAddEvent(e: React.FormEvent) {
    e.preventDefault()
    if (!eventTitle.trim()) return
    const startsAt = new Date(eventStart).toISOString()
    const endsAt = new Date(eventEnd).toISOString()
    const nowIso = new Date().toISOString()
    const ev: Tables<'events'> = {
      id: crypto.randomUUID(),
      user_id: userId || 'demo-user',
      title: eventTitle.trim(),
      description: null,
      category: eventCategory,
      priority: 'medium',
      starts_at: startsAt,
      ends_at: endsAt >= startsAt ? endsAt : startsAt,
      recurrence_rule: eventRecurrence,
      reminder_minutes: eventReminder === 'none' ? null : Number(eventReminder),
      location: null,
      created_at: nowIso,
      updated_at: nowIso,
    }
    setState((p) => ({
      ...p,
      events: [...p.events, ev].sort((a, b) => a.starts_at.localeCompare(b.starts_at)),
    }))
    setEventTitle('')
    setShowEventForm(false)
    if (userId) await supabase.from('events').insert(ev)
  }

  async function deleteEvent(id: string) {
    setState((p) => ({ ...p, events: p.events.filter((e) => e.id !== id) }))
    if (userId) await supabase.from('events').delete().eq('id', id)
  }

  function eventHasConflict(ev: Tables<'events'>) {
    const s = new Date(ev.starts_at).getTime()
    const e = new Date(ev.ends_at).getTime()
    return state.events.some((other) => {
      if (other.id === ev.id) return false
      const os = new Date(other.starts_at).getTime()
      const oe = new Date(other.ends_at).getTime()
      return os < e && oe > s
    })
  }

  // Weekly Planner actions
  async function addWeeklyBlock(block: {
    title: string
    category: string
    day_index: number
    start_hour: number
    duration_hours: number
    is_recurring: boolean
  }) {
    const nowIso = new Date().toISOString()
    const row: Tables<'weekly_schedules'> = {
      id: crypto.randomUUID(),
      user_id: userId || 'demo-user',
      ...block,
      week_start: weekStart,
      event_id: null,
      created_at: nowIso,
      updated_at: nowIso,
    }
    setState((p) => ({ ...p, weeklySchedules: [...p.weeklySchedules, row] }))
    if (userId) await supabase.from('weekly_schedules').insert(row)
  }

  async function moveWeeklyBlock(id: string, day_index: number, start_hour: number) {
    const nowIso = new Date().toISOString()
    setState((p) => ({
      ...p,
      weeklySchedules: p.weeklySchedules.map((b) =>
        b.id === id ? { ...b, day_index, start_hour, updated_at: nowIso } : b
      ),
    }))
    if (userId) {
      await supabase
        .from('weekly_schedules')
        .update({ day_index, start_hour, updated_at: nowIso })
        .eq('id', id)
    }
  }

  async function deleteWeeklyBlock(id: string) {
    setState((p) => ({
      ...p,
      weeklySchedules: p.weeklySchedules.filter((b) => b.id !== id),
    }))
    if (userId) await supabase.from('weekly_schedules').delete().eq('id', id)
  }

  // Goals actions
  async function addGoal(goal: { title: string; parent_id: string | null; category: string }) {
    const nowIso = new Date().toISOString()
    const row: Tables<'goals'> = {
      id: crypto.randomUUID(),
      user_id: userId || 'demo-user',
      parent_id: goal.parent_id,
      title: goal.title,
      category: goal.category,
      progress: 0,
      target_date: null,
      status: 'active',
      node_order: state.goals.length + 1,
      created_at: nowIso,
      updated_at: nowIso,
    }
    setState((p) => ({ ...p, goals: [...p.goals, row] }))
    if (userId) await supabase.from('goals').insert(row)
  }

  async function updateGoalProgress(id: string, progress: number) {
    const nowIso = new Date().toISOString()
    const status = progress >= 100 ? 'completed' : 'active'
    setState((p) => ({
      ...p,
      goals: p.goals.map((g) => (g.id === id ? { ...g, progress, status, updated_at: nowIso } : g)),
    }))
    if (userId) {
      await supabase.from('goals').update({ progress, status, updated_at: nowIso }).eq('id', id)
    }
  }

  async function deleteGoal(id: string) {
    setState((p) => ({
      ...p,
      goals: p.goals.filter((g) => g.id !== id && g.parent_id !== id),
    }))
    if (userId) await supabase.from('goals').delete().eq('id', id)
  }

  // Module entries
  async function addModuleEntry(entry: {
    module_slug: 'fitness' | 'law' | 'content' | 'finance'
    title: string
    status: string
    metric_value: number | null
    metric_unit: string | null
  }) {
    const nowIso = new Date().toISOString()
    const row: Tables<'module_entries'> = {
      id: crypto.randomUUID(),
      user_id: userId || 'demo-user',
      ...entry,
      entry_date: todayIso,
      meta: {},
      created_at: nowIso,
      updated_at: nowIso,
    }
    setState((p) => ({ ...p, moduleEntries: [row, ...p.moduleEntries] }))
    if (userId) await supabase.from('module_entries').insert(row)
  }

  async function deleteModuleEntry(id: string) {
    setState((p) => ({ ...p, moduleEntries: p.moduleEntries.filter((e) => e.id !== id) }))
    if (userId) await supabase.from('module_entries').delete().eq('id', id)
  }

  // Notifications
  async function markNotificationRead(id: string) {
    setState((p) => ({
      ...p,
      notifications: p.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
    }))
    if (userId) await supabase.from('notifications').update({ is_read: true }).eq('id', id)
  }

  async function markAllRead() {
    setState((p) => ({
      ...p,
      notifications: p.notifications.map((n) => ({ ...n, is_read: true })),
    }))
    if (userId) await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId)
  }

  async function clearReadNotifications() {
    setState((p) => ({
      ...p,
      notifications: p.notifications.filter((n) => !n.is_read),
    }))
    if (userId) {
      await supabase.from('notifications').delete().eq('user_id', userId).eq('is_read', true)
    }
  }

  async function checkDueRemindersNow() {
    if (!userId) return
    const res = await fetch('/api/reminders/check', { method: 'POST' })
    if (res.ok) await refreshFromCloud()
  }

  // Web Push subscription
  async function enableDevicePush() {
    setPushStatusMsg(null)
    if (!pushSupported) {
      setPushStatusMsg(copy.settings.pushUnsupported)
      return
    }
    const perm = await Notification.requestPermission()
    if (perm !== 'granted') {
      setPushStatusMsg(lang === 'fa' ? 'مجوز اعلان توسط مرورگر رد شد' : 'Notification permission denied')
      return
    }
    const vapidPublic = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
    if (!vapidPublic) {
      setPushStatusMsg('VAPID public key missing')
      return
    }
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(vapidPublic),
    })

    if (userId) {
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub.toJSON(), platform: navigator.platform || 'web' }),
      })
      if (!res.ok) {
        setPushStatusMsg('Failed to save subscription')
        return
      }
    }
    setPushSubscribed(true)
    setState((p) => ({
      ...p,
      notificationSettings: { ...p.notificationSettings, push_enabled: true },
    }))
    setPushStatusMsg(lang === 'fa' ? 'اعلان پوش این دستگاه فعال شد' : 'Device push enabled')
  }

  async function disableDevicePush() {
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.getSubscription()
    if (sub) {
      if (userId) {
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        })
      }
      await sub.unsubscribe()
    }
    setPushSubscribed(false)
    setState((p) => ({
      ...p,
      notificationSettings: { ...p.notificationSettings, push_enabled: false },
    }))
  }

  async function sendTestPush() {
    if (!userId) {
      setPushStatusMsg(copy.status.signInToSync)
      return
    }
    const res = await fetch('/api/push/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ lang }),
    })
    const data = await res.json().catch(() => ({}))
    setPushStatusMsg(
      res.ok
        ? lang === 'fa'
          ? `ارسال شد (${data.sent ?? 0} دستگاه)`
          : `Sent to ${data.sent ?? 0} device(s)`
        : data.error || 'Error'
    )
    await refreshFromCloud()
  }

  // Widget customization
  async function toggleModuleEnabled(mod: Tables<'modules'>) {
    const enabled = !mod.enabled
    setState((p) => ({
      ...p,
      modules: p.modules.map((m) => (m.id === mod.id ? { ...m, enabled } : m)),
    }))
    if (userId) await supabase.from('modules').update({ enabled }).eq('id', mod.id)
  }

  async function moveModulePosition(idx: number, dir: -1 | 1) {
    const nextIdx = idx + dir
    if (nextIdx < 0 || nextIdx >= state.modules.length) return
    const copyMods = [...state.modules]
    const [picked] = copyMods.splice(idx, 1)
    copyMods.splice(nextIdx, 0, picked)
    const reindexed = copyMods.map((m, i) => ({ ...m, position: i + 1 }))
    setState((p) => ({ ...p, modules: reindexed }))
    if (userId) {
      await Promise.all(
        reindexed.map((m) => supabase.from('modules').update({ position: m.position }).eq('id', m.id))
      )
    }
  }

  function downloadBackupJson() {
    const payload = {
      exported_at: new Date().toISOString(),
      app: 'personal-life-os',
      data: state,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `life-os-backup-${todayIso}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 2000)
  }

  // Seed bilingual sample data into newly registered user account
  async function seedSampleToCloud() {
    if (!userId) return
    const demo = createDemoState(userId)
    const omitId = <T extends { id: string }>({ id, ...rest }: T) => {
      void id
      return rest
    }
    await Promise.all([
      supabase.from('tasks').insert(demo.tasks.map(omitId)),
      supabase.from('events').insert(demo.events.map(omitId)),
      supabase.from('weekly_schedules').insert(demo.weeklySchedules.map(omitId)),
      supabase.from('habits').insert(demo.habits.map(omitId)),
      supabase.from('goals').insert(demo.goals.filter((g) => !g.parent_id).map(omitId)),
      supabase.from('module_entries').insert(demo.moduleEntries.map(omitId)),
    ])
    await refreshFromCloud()
    setSettingsSavedMsg(copy.settings.saved)
  }

  async function saveNotificationAndProfileSettings(e: React.FormEvent) {
    e.preventDefault()
    if (userId) {
      await Promise.all([
        supabase
          .from('profiles')
          .update({
            word_of_year: state.profile.word_of_year,
            timezone: state.preferences.timezone,
          })
          .eq('id', userId),
        supabase
          .from('user_preferences')
          .upsert({ ...state.preferences, user_id: userId }, { onConflict: 'user_id' }),
        supabase
          .from('notification_settings')
          .upsert({ ...state.notificationSettings, user_id: userId }, { onConflict: 'user_id' }),
      ])
    }
    setSettingsSavedMsg(copy.settings.saved)
    window.setTimeout(() => setSettingsSavedMsg(null), 2500)
  }

  const unreadCount = state.notifications.filter((n) => !n.is_read).length
  const completedTasksCount = state.tasks.filter((tItem) => tItem.completed).length

  const dayLabels = lang === 'fa' ? WEEKDAYS_SHORT_FA : WEEKDAYS_SHORT_EN
  const trendData = dayLabels.map((label, idx) => {
    const dayBlocks = state.weeklySchedules.filter((b) => b.day_index === idx).length
    const completedBonus = idx === getZonedDateParts(new Date(), timezone).satDayIndex ? completedTasksCount : Math.max(0, dayBlocks - 1)
    return {
      label,
      planned: Math.max(1, dayBlocks + 1),
      completed: Math.min(dayBlocks + 2, completedBonus + 1),
    }
  })

  const navItems: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { key: 'overview', label: copy.nav.overview, icon: LayoutDashboard },
    { key: 'weekly', label: copy.nav.weekly, icon: CalendarDays },
    { key: 'goals', label: copy.nav.goals, icon: Target },
    { key: 'modules', label: copy.nav.modules, icon: Layers },
    { key: 'notifications', label: copy.nav.notifications, icon: Bell, badge: unreadCount || undefined },
    { key: 'settings', label: copy.nav.settings, icon: Settings },
  ]

  const isEnabled = (slug: string) => state.modules.find((m) => m.slug === slug)?.enabled ?? true

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      {/* Desktop Sidebar (inline-start) */}
      <aside
        className="hidden lg:flex lg:w-64 lg:flex-col lg:shrink-0 border-e p-4 justify-between"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        <div>
          <div className="px-2 py-2 mb-6 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <div className="min-w-0">
                <p className="text-base font-semibold truncate">{copy.brand}</p>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                  {copy.brandSub}
                </p>
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = tab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className="w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    border: active ? '1px solid var(--border-hairline)' : '1px solid transparent',
                  }}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className="w-4 h-4 shrink-0"
                      style={{ color: active ? 'var(--accent)' : 'var(--text-muted)' }}
                      strokeWidth={1.5}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge ? (
                    <span
                      className="text-xs font-mono tabular-nums px-1.5 py-0.5 rounded-md"
                      style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </nav>
        </div>

        {/* Account & Sync Box */}
        <div
          className="rounded-xl border p-3 space-y-2.5"
          style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2 text-xs">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor:
                  syncState === 'live'
                    ? 'var(--emerald)'
                    : syncState === 'reconnecting'
                      ? 'var(--accent)'
                      : 'var(--text-muted)',
              }}
            />
            <span style={{ color: 'var(--text-secondary)' }}>
              {syncState === 'live'
                ? copy.status.live
                : syncState === 'reconnecting'
                  ? copy.status.reconnecting
                  : copy.status.localPreview}
            </span>
          </div>

          {userId ? (
            <div className="space-y-2">
              <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>
                <bdi dir="ltr">{userEmail}</bdi>
              </p>
              <form action="/auth/signout" method="post">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-lg border py-1.5 text-xs"
                  style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>{copy.status.signOut}</span>
                </button>
              </form>
            </div>
          ) : (
            <Link
              href="/login"
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-medium"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <LogIn className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{copy.status.signInToSync}</span>
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col pb-20 lg:pb-8">
        {/* Top bar */}
        <header
          className="border-b px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-canvas)' }}
        >
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-lg sm:text-xl font-semibold">
                {formatIsoDateForCalendar(todayIso, calendar, lang, true)}
              </h1>
              <span
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-mono tabular-nums"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                <Clock className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} strokeWidth={1.5} />
                <bdi dir="ltr">{clockText}</bdi>
              </span>
            </div>
            <p className="text-xs mt-1 tabular-nums" style={{ color: 'var(--text-muted)' }}>
              {yearInfo.remainingDays} {copy.header.daysLeft} · {copy.header.wordOfYear}:{' '}
              <span style={{ color: 'var(--accent)' }}>{state.profile.word_of_year}</span>
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {!userId && (
              <Link
                href="/login"
                className="lg:hidden inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <LogIn className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{copy.auth.signIn}</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => updatePreferences({ language: lang === 'fa' ? 'en' : 'fa' })}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <Globe className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>{lang === 'fa' ? 'EN' : 'فا'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                updatePreferences({
                  theme: state.preferences.theme === 'light_modern' ? 'dark_cinematic' : 'light_modern',
                })
              }
              aria-label="Toggle theme"
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              {state.preferences.theme === 'light_modern' ? (
                <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
              ) : (
                <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
              )}
              <span className="hidden sm:inline">
                {state.preferences.theme === 'light_modern' ? copy.header.darkTheme : copy.header.lightTheme}
              </span>
            </button>

            {tab === 'overview' && (
              <button
                type="button"
                onClick={() => setShowWidgetDrawer((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
                style={{
                  borderColor: showWidgetDrawer ? 'var(--accent)' : 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                }}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span className="hidden sm:inline">{copy.header.customizeWidgets}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setTab('notifications')}
              aria-label={copy.nav.notifications}
              className="relative inline-flex items-center justify-center rounded-xl border w-9 h-9"
              style={{
                borderColor: 'var(--border-hairline)',
                backgroundColor: 'var(--bg-surface)',
                color: 'var(--text-secondary)',
              }}
            >
              <Bell className="w-4 h-4" strokeWidth={1.5} />
              {unreadCount > 0 && (
                <span
                  className="absolute -top-1 -end-1 min-w-4 h-4 rounded-full px-1 text-[10px] font-mono tabular-nums flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </header>

        {/* Body */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          {/* Widget customizer panel */}
          {tab === 'overview' && showWidgetDrawer && (
            <section
              className="rounded-2xl border p-4 space-y-3"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-strong)' }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium">{copy.widgets.title}</h2>
                <button
                  type="button"
                  onClick={() => setShowWidgetDrawer(false)}
                  className="text-xs"
                  style={{ color: 'var(--text-muted)' }}
                >
                  ×
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {state.modules.map((mod, idx) => (
                  <div
                    key={mod.id}
                    className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2 text-xs"
                    style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                  >
                    <label className="inline-flex items-center gap-2 cursor-pointer min-w-0">
                      <input
                        type="checkbox"
                        checked={mod.enabled}
                        onChange={() => toggleModuleEnabled(mod)}
                        className="accent-amber-500"
                      />
                      <span className="truncate">{lang === 'fa' ? mod.title_fa : mod.title_en}</span>
                    </label>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveModulePosition(idx, -1)}
                        aria-label={copy.widgets.moveUp}
                        className="p-1 rounded hover:bg-white/5"
                      >
                        <ArrowUp className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveModulePosition(idx, 1)}
                        aria-label={copy.widgets.moveDown}
                        className="p-1 rounded hover:bg-white/5"
                      >
                        <ArrowDown className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {tab === 'overview' && (
            <div className="space-y-6">
              {userId && state.tasks.length === 0 && state.goals.length === 0 && state.habits.length === 0 && (
                <section
                  className="rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent)' }}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {lang === 'fa'
                        ? 'فضای شخصی شما آماده است'
                        : 'Your personal workspace is ready'}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                      {lang === 'fa'
                        ? 'می‌توانید کارها و اهداف خودتان را ثبت کنید یا با داده‌های نمونه شروع کنید'
                        : 'Add your own tasks and goals or populate a bilingual starter set'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={seedSampleToCloud}
                    className="rounded-xl px-4 py-2 text-xs font-medium shrink-0"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    {copy.settings.seedSample}
                  </button>
                </section>
              )}
              {/* Top Telemetry Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <TodayProgressRing completed={completedTasksCount} total={state.tasks.length} lang={lang} />
                {isEnabled('habits') && (
                  <>
                    <WaterCard
                      glasses={state.dailyCheckin.water_glasses}
                      goal={state.preferences.water_goal}
                      lang={lang}
                      onChange={(water_glasses) => updateCheckin({ water_glasses })}
                    />
                    <SleepAndMoveCards
                      sleepHours={state.dailyCheckin.sleep_hours}
                      sleepGoal={state.preferences.sleep_goal_hours}
                      moveMinutes={state.dailyCheckin.move_minutes}
                      moveGoal={state.preferences.move_goal_minutes}
                      lang={lang}
                      onSleepChange={(sleep_hours) => updateCheckin({ sleep_hours })}
                      onMoveChange={(move_minutes) => updateCheckin({ move_minutes })}
                    />
                  </>
                )}
              </div>

              {/* Main 2-column Dashboard Grid */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Primary column (8 cols) */}
                <div className="xl:col-span-7 space-y-6">
                  {isEnabled('today') && (
                    <section
                      className="rounded-2xl border p-5 space-y-4"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="text-base font-medium">{copy.today.title}</h2>
                        <span className="text-xs font-mono tabular-nums" style={{ color: 'var(--text-muted)' }}>
                          {completedTasksCount}/{state.tasks.length}
                        </span>
                      </div>

                      <form onSubmit={handleAddTask} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder={copy.today.addTaskPlaceholder}
                          className="sm:col-span-6 rounded-xl border px-3 py-2 text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <select
                          value={newTaskBucket}
                          onChange={(e) => setNewTaskBucket(e.target.value as typeof newTaskBucket)}
                          className="sm:col-span-2 rounded-xl border px-2 py-2 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <option value="morning">{copy.today.morning}</option>
                          <option value="afternoon">{copy.today.afternoon}</option>
                          <option value="evening">{copy.today.evening}</option>
                          <option value="backlog">{copy.today.backlog}</option>
                        </select>
                        <select
                          value={newTaskReminder}
                          onChange={(e) => setNewTaskReminder(e.target.value)}
                          className="sm:col-span-2 rounded-xl border px-2 py-2 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-elevated)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          <option value="none">{copy.today.noReminder}</option>
                          <option value="5">5 {copy.today.minBefore}</option>
                          <option value="15">15 {copy.today.minBefore}</option>
                          <option value="30">30 {copy.today.minBefore}</option>
                          <option value="60">60 {copy.today.minBefore}</option>
                        </select>
                        <button
                          type="submit"
                          className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-medium"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          <Plus className="w-4 h-4" strokeWidth={1.5} />
                          <span>{copy.today.add}</span>
                        </button>
                      </form>

                      {/* Task buckets */}
                      <div className="space-y-4">
                        {(['morning', 'afternoon', 'evening', 'backlog'] as const).map((bucket) => {
                          const list = state.tasks.filter((tItem) => tItem.bucket === bucket)
                          if (list.length === 0) return null
                          return (
                            <div key={bucket} className="space-y-1.5">
                              <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
                                {copy.today[bucket]}
                              </p>
                              <div className="space-y-1.5">
                                {list.map((task) => (
                                  <div
                                    key={task.id}
                                    className="rounded-xl border px-3 py-2.5 flex items-center justify-between gap-3 transition-colors"
                                    style={{
                                      backgroundColor: 'var(--bg-elevated)',
                                      borderColor: 'var(--border-hairline)',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => toggleTask(task)}
                                      className="flex items-center gap-3 min-w-0 text-start flex-1"
                                    >
                                      {task.completed ? (
                                        <CheckCircle2
                                          className="w-4 h-4 shrink-0"
                                          style={{ color: 'var(--emerald)' }}
                                          strokeWidth={1.5}
                                        />
                                      ) : (
                                        <Circle
                                          className="w-4 h-4 shrink-0"
                                          style={{ color: 'var(--text-muted)' }}
                                          strokeWidth={1.5}
                                        />
                                      )}
                                      <span
                                        className="text-sm truncate"
                                        style={{
                                          color: task.completed ? 'var(--text-muted)' : 'var(--text-primary)',
                                          textDecoration: task.completed ? 'line-through' : 'none',
                                        }}
                                      >
                                        {task.title}
                                      </span>
                                    </button>
                                    <div className="flex items-center gap-2 shrink-0">
                                      <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                                        {copy.today.priority[task.priority as keyof typeof copy.today.priority] ||
                                          task.priority}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => deleteTask(task.id)}
                                        aria-label="Delete task"
                                        className="p-1 rounded-md"
                                        style={{ color: 'var(--text-muted)' }}
                                      >
                                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </section>
                  )}

                  {/* Upcoming Events */}
                  <section
                    className="rounded-2xl border p-5 space-y-4"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-medium">{copy.upcoming.title}</h2>
                      <button
                        type="button"
                        onClick={() => setShowEventForm((v) => !v)}
                        className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium"
                        style={{
                          borderColor: 'var(--border-hairline)',
                          backgroundColor: 'var(--bg-elevated)',
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{copy.upcoming.addEvent}</span>
                      </button>
                    </div>

                    {showEventForm && (
                      <form
                        onSubmit={handleAddEvent}
                        className="rounded-xl border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
                        style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-hairline)' }}
                      >
                        <input
                          type="text"
                          required
                          value={eventTitle}
                          onChange={(e) => setEventTitle(e.target.value)}
                          placeholder={copy.upcoming.eventTitle}
                          className="sm:col-span-2 rounded-lg border px-3 py-2 text-sm outline-none"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                          }}
                        />
                        <div>
                          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                            {copy.upcoming.startsAt}
                          </label>
                          <input
                            type="datetime-local"
                            dir="ltr"
                            value={eventStart}
                            onChange={(e) => setEventStart(e.target.value)}
                            className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--text-primary)',
                            }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                            {copy.upcoming.endsAt}
                          </label>
                          <input
                            type="datetime-local"
                            dir="ltr"
                            value={eventEnd}
                            onChange={(e) => setEventEnd(e.target.value)}
                            className="w-full rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--text-primary)',
                            }}
                          />
                        </div>
                        <select
                          value={eventCategory}
                          onChange={(e) => setEventCategory(e.target.value)}
                          className="rounded-lg border px-2.5 py-1.5 text-xs outline-none"
                          style={{
                            backgroundColor: 'var(--bg-surface)',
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
                        <div className="flex items-center gap-2">
                          <select
                            value={eventRecurrence}
                            onChange={(e) => setEventRecurrence(e.target.value)}
                            className="flex-1 rounded-lg border px-2 py-1.5 text-xs outline-none"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            {Object.entries(copy.upcoming.recurrenceOptions).map(([k, label]) => (
                              <option key={k} value={k}>
                                {label}
                              </option>
                            ))}
                          </select>
                          <select
                            value={eventReminder}
                            onChange={(e) => setEventReminder(e.target.value)}
                            className="rounded-lg border px-2 py-1.5 text-xs outline-none"
                            style={{
                              backgroundColor: 'var(--bg-surface)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--text-primary)',
                            }}
                          >
                            <option value="5">5m</option>
                            <option value="15">15m</option>
                            <option value="30">30m</option>
                            <option value="60">60m</option>
                            <option value="none">—</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          className="sm:col-span-2 rounded-lg py-2 text-xs font-medium"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          {copy.upcoming.saveEvent}
                        </button>
                      </form>
                    )}

                    {state.events.length === 0 ? (
                      <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                        {copy.upcoming.noEvents}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {state.events.slice(0, 6).map((ev) => {
                          const conflict = eventHasConflict(ev)
                          const evIso = getZonedDateParts(new Date(ev.starts_at), timezone).isoDate
                          return (
                            <div
                              key={ev.id}
                              className="rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3"
                              style={{
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: conflict ? 'var(--danger)' : 'var(--border-hairline)',
                              }}
                            >
                              <div className="min-w-0">
                                <p className="text-sm font-medium truncate">{ev.title}</p>
                                <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--text-muted)' }}>
                                  {formatIsoDateForCalendar(evIso, calendar, lang)} ·{' '}
                                  <bdi dir="ltr">
                                    {formatTimeInZone(ev.starts_at, timezone, lang)}–
                                    {formatTimeInZone(ev.ends_at, timezone, lang)}
                                  </bdi>
                                  {conflict ? ` · ${copy.upcoming.conflict}` : ''}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => deleteEvent(ev.id)}
                                className="p-1 rounded-md shrink-0"
                                style={{ color: 'var(--text-muted)' }}
                                aria-label="Delete event"
                              >
                                <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </section>
                </div>

                {/* Secondary column (5 cols): Brain Dump + Check-in + Habits */}
                <div className="xl:col-span-5 space-y-6">
                  {isEnabled('brain_dump') && (
                    <section
                      className="rounded-2xl border p-5 space-y-3"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                    >
                      <div>
                        <h2 className="text-base font-medium">{copy.brainDump.title}</h2>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          {copy.brainDump.subtitle}
                        </p>
                      </div>
                      <textarea
                        rows={4}
                        value={dumpText}
                        onChange={(e) => setDumpText(e.target.value)}
                        placeholder={copy.brainDump.placeholder}
                        className="w-full rounded-xl border p-3 text-sm outline-none resize-y"
                        style={{
                          backgroundColor: 'var(--bg-elevated)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs" style={{ color: 'var(--emerald)' }}>
                          {dumpMessage || ''}
                        </span>
                        <button
                          type="button"
                          onClick={handleBrainDumpSort}
                          disabled={!dumpText.trim()}
                          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-medium disabled:opacity-50"
                          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                        >
                          <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>{copy.brainDump.sortIt}</span>
                        </button>
                      </div>
                    </section>
                  )}

                  {isEnabled('habits') && (
                    <>
                      {/* Mood & Energy Check-in */}
                      <section
                        className="rounded-2xl border p-5 space-y-4"
                        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                      >
                        <h2 className="text-base font-medium">{copy.telemetry.checkin}</h2>
                        <div className="space-y-3">
                          <div>
                            <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                              {copy.telemetry.mood}
                            </p>
                            <div className="grid grid-cols-5 gap-1.5">
                              {copy.telemetry.moodLabels.map((label, i) => {
                                const val = i + 1
                                const active = state.dailyCheckin.mood === val
                                return (
                                  <button
                                    key={label}
                                    type="button"
                                    onClick={() => updateCheckin({ mood: val })}
                                    className="rounded-lg border py-1.5 text-xs transition-colors"
                                    style={{
                                      borderColor: active ? 'var(--accent)' : 'var(--border-hairline)',
                                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-elevated)',
                                      color: active ? 'var(--accent)' : 'var(--text-secondary)',
                                    }}
                                  >
                                    {label}
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          <div>
                            <p className="text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                              {copy.telemetry.energy}
                            </p>
                            <div className="grid grid-cols-5 gap-1.5">
                              {[1, 2, 3, 4, 5].map((val) => {
                                const active = state.dailyCheckin.energy === val
                                return (
                                  <button
                                    key={val}
                                    type="button"
                                    onClick={() => updateCheckin({ energy: val })}
                                    className="rounded-lg border py-1.5 text-xs font-mono tabular-nums transition-colors"
                                    style={{
                                      borderColor: active ? 'var(--emerald)' : 'var(--border-hairline)',
                                      backgroundColor: active ? 'var(--emerald-soft)' : 'var(--bg-elevated)',
                                      color: active ? 'var(--emerald)' : 'var(--text-secondary)',
                                    }}
                                  >
                                    {val}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      </section>

                      {/* Daily Habits */}
                      <section
                        className="rounded-2xl border p-5 space-y-4"
                        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                      >
                        <h2 className="text-base font-medium">{copy.telemetry.habitsTitle}</h2>
                        <div className="space-y-2">
                          {state.habits.map((habit) => {
                            const dates = Array.isArray(habit.completed_dates)
                              ? (habit.completed_dates as string[])
                              : []
                            const doneToday = dates.includes(todayIso)
                            return (
                              <button
                                key={habit.id}
                                type="button"
                                onClick={() => toggleHabitToday(habit)}
                                className="w-full rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-colors"
                                style={{
                                  backgroundColor: 'var(--bg-elevated)',
                                  borderColor: doneToday ? 'var(--emerald)' : 'var(--border-hairline)',
                                }}
                              >
                                <span className="flex items-center gap-2.5 min-w-0">
                                  {doneToday ? (
                                    <CheckCircle2
                                      className="w-4 h-4 shrink-0"
                                      style={{ color: 'var(--emerald)' }}
                                      strokeWidth={1.5}
                                    />
                                  ) : (
                                    <Circle
                                      className="w-4 h-4 shrink-0"
                                      style={{ color: 'var(--text-muted)' }}
                                      strokeWidth={1.5}
                                    />
                                  )}
                                  <span className="text-sm truncate">{habit.title}</span>
                                </span>
                                <span className="text-xs font-mono tabular-nums shrink-0" style={{ color: 'var(--text-muted)' }}>
                                  {habit.streak} {copy.telemetry.streak}
                                </span>
                              </button>
                            )
                          })}
                        </div>

                        <form onSubmit={handleAddHabit} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={newHabitTitle}
                            onChange={(e) => setNewHabitTitle(e.target.value)}
                            placeholder={copy.telemetry.addHabitPlaceholder}
                            className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none"
                            style={{
                              backgroundColor: 'var(--bg-elevated)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--text-primary)',
                            }}
                          />
                          <button
                            type="submit"
                            className="rounded-xl border px-3 py-2 text-sm"
                            style={{
                              borderColor: 'var(--border-hairline)',
                              backgroundColor: 'var(--bg-elevated)',
                            }}
                          >
                            <Plus className="w-4 h-4" strokeWidth={1.5} />
                          </button>
                        </form>
                      </section>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {tab === 'weekly' && (
            <WeeklyPlanner
              lang={lang}
              calendar={calendar}
              weekStart={weekStart}
              blocks={state.weeklySchedules.filter((b) => b.week_start === weekStart || b.is_recurring)}
              onWeekChange={setWeekStart}
              onResetWeek={() => setWeekStart(getSaturdayWeekStart(new Date(), timezone))}
              onAddBlock={addWeeklyBlock}
              onMoveBlock={moveWeeklyBlock}
              onDeleteBlock={deleteWeeklyBlock}
            />
          )}

          {tab === 'goals' && (
            <GoalsAndYear
              lang={lang}
              calendar={calendar}
              timezone={timezone}
              wordOfYear={state.profile.word_of_year}
              goals={state.goals}
              habits={state.habits}
              trendData={trendData}
              onAddGoal={addGoal}
              onUpdateGoalProgress={updateGoalProgress}
              onDeleteGoal={deleteGoal}
            />
          )}

          {tab === 'modules' && (
            <ModulesWorkspace
              lang={lang}
              calendar={calendar}
              entries={state.moduleEntries}
              onAddEntry={addModuleEntry}
              onDeleteEntry={deleteModuleEntry}
            />
          )}

          {tab === 'notifications' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{copy.notifications.title}</h2>
                  <p className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {unreadCount} {copy.notifications.unread}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {userId && (
                    <button
                      type="button"
                      onClick={checkDueRemindersNow}
                      className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
                      style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                    >
                      <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{copy.notifications.runCheck}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs"
                    style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>{copy.notifications.markAllRead}</span>
                  </button>
                  <button
                    type="button"
                    onClick={clearReadNotifications}
                    className="rounded-xl border px-3 py-1.5 text-xs"
                    style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    {copy.notifications.clearRead}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {(['all', 'event', 'task', 'habit', 'summary', 'reminder'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNotifFilter(cat)}
                    className="rounded-xl border px-3 py-1.5 text-xs"
                    style={{
                      borderColor: notifFilter === cat ? 'var(--accent)' : 'var(--border-hairline)',
                      backgroundColor: notifFilter === cat ? 'var(--accent-soft)' : 'var(--bg-surface)',
                      color: notifFilter === cat ? 'var(--accent)' : 'var(--text-secondary)',
                    }}
                  >
                    {copy.notifications[cat]}
                  </button>
                ))}
              </div>

              <div
                className="rounded-2xl border divide-y"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
              >
                {state.notifications
                  .filter((n) => notifFilter === 'all' || n.category === notifFilter)
                  .map((n) => (
                    <div
                      key={n.id}
                      className="px-5 py-4 flex items-start justify-between gap-4"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span
                          className="w-2 h-2 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: n.is_read ? 'var(--border-strong)' : 'var(--accent)' }}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{n.title}</p>
                          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                            {n.body}
                          </p>
                          <p className="text-[11px] font-mono mt-1 tabular-nums" style={{ color: 'var(--text-muted)' }}>
                            <bdi dir="ltr">{formatTimeInZone(n.created_at, timezone, lang)}</bdi>
                          </p>
                        </div>
                      </div>
                      {!n.is_read && (
                        <button
                          type="button"
                          onClick={() => markNotificationRead(n.id)}
                          className="rounded-lg border px-2.5 py-1 text-xs shrink-0"
                          style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  ))}
                {state.notifications.filter((n) => notifFilter === 'all' || n.category === notifFilter).length === 0 && (
                  <p className="p-6 text-sm" style={{ color: 'var(--text-muted)' }}>
                    {copy.notifications.empty}
                  </p>
                )}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <form onSubmit={saveNotificationAndProfileSettings} className="space-y-6 max-w-3xl">
              <h2 className="text-xl font-semibold">{copy.settings.title}</h2>

              <div
                className="rounded-2xl border p-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
              >
                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {copy.settings.language}
                  </label>
                  <select
                    value={state.preferences.language}
                    onChange={(e) => updatePreferences({ language: e.target.value })}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="fa">فارسی</option>
                    <option value="en">English</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {copy.settings.calendar}
                  </label>
                  <select
                    value={state.preferences.calendar_system}
                    onChange={(e) => updatePreferences({ calendar_system: e.target.value })}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="jalali">{copy.settings.jalali}</option>
                    <option value="gregorian">{copy.settings.gregorian}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {copy.settings.theme}
                  </label>
                  <select
                    value={state.preferences.theme}
                    onChange={(e) => updatePreferences({ theme: e.target.value })}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="dark_cinematic">{copy.settings.darkCinematic}</option>
                    <option value="light_modern">{copy.settings.lightModern}</option>
                    <option value="system">{copy.settings.systemTheme}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {copy.settings.timezone}
                  </label>
                  <select
                    dir="ltr"
                    value={state.preferences.timezone}
                    onChange={(e) => updatePreferences({ timezone: e.target.value })}
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value="Asia/Tehran">Asia/Tehran (UTC+03:30)</option>
                    <option value="Europe/Berlin">Europe/Berlin</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="UTC">UTC</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {copy.header.wordOfYear}
                  </label>
                  <input
                    type="text"
                    value={state.profile.word_of_year}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        profile: { ...p.profile, word_of_year: e.target.value },
                      }))
                    }
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                <div>
                  <label className="block text-xs mb-1.5" style={{ color: 'var(--text-muted)' }}>
                    {copy.settings.reminderIntervals}
                  </label>
                  <select
                    value={state.notificationSettings.default_reminder_minutes}
                    onChange={(e) =>
                      setState((p) => ({
                        ...p,
                        notificationSettings: {
                          ...p.notificationSettings,
                          default_reminder_minutes: Number(e.target.value),
                        },
                      }))
                    }
                    className="w-full rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <option value={5}>5</option>
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={60}>60</option>
                  </select>
                </div>
              </div>

              {/* Web Push Card */}
              <div
                className="rounded-2xl border p-5 space-y-3"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-medium">{copy.settings.pushSection}</h3>
                  <span
                    className="text-xs px-2.5 py-1 rounded-lg"
                    style={{
                      backgroundColor: pushSubscribed ? 'var(--emerald-soft)' : 'var(--bg-elevated)',
                      color: pushSubscribed ? 'var(--emerald)' : 'var(--text-muted)',
                    }}
                  >
                    {pushSupported ? copy.settings.pushSupported : copy.settings.pushUnsupported}
                  </span>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {copy.settings.iosNote}
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!pushSubscribed ? (
                    <button
                      type="button"
                      onClick={enableDevicePush}
                      disabled={!pushSupported}
                      className="rounded-xl px-4 py-2 text-xs font-medium disabled:opacity-50"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                    >
                      {copy.settings.enablePush}
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={sendTestPush}
                        className="rounded-xl px-4 py-2 text-xs font-medium"
                        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                      >
                        {copy.settings.sendTestPush}
                      </button>
                      <button
                        type="button"
                        onClick={disableDevicePush}
                        className="rounded-xl border px-4 py-2 text-xs"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                      >
                        {copy.settings.disablePush}
                      </button>
                    </>
                  )}
                  {pushStatusMsg && (
                    <span className="text-xs" style={{ color: 'var(--emerald)' }}>
                      {pushStatusMsg}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="rounded-xl px-5 py-2.5 text-sm font-medium"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    {copy.settings.saveSettings}
                  </button>
                  {settingsSavedMsg && (
                    <span className="text-xs" style={{ color: 'var(--emerald)' }}>
                      {settingsSavedMsg}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={downloadBackupJson}
                    className="rounded-xl border px-4 py-2 text-xs"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                  >
                    {lang === 'fa' ? 'دانلود بکاپ (JSON)' : 'Export backup (JSON)'}
                  </button>
                  {userId && (
                    <button
                      type="button"
                      onClick={seedSampleToCloud}
                      className="rounded-xl border px-4 py-2 text-xs"
                      style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                    >
                      {copy.settings.seedSample}
                    </button>
                  )}
                </div>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 border-t px-2 py-1.5 grid grid-cols-5 gap-1 z-30"
        style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
      >
        {navItems
          .filter((item) => item.key !== 'notifications')
          .map((item) => {
            const Icon = item.icon
            const active = tab === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className="flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px]"
                style={{
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                  backgroundColor: active ? 'var(--bg-elevated)' : 'transparent',
                }}
              >
                <Icon className="w-4 h-4 mb-0.5" strokeWidth={1.5} />
                <span className="truncate max-w-full px-1">{item.label}</span>
              </button>
            )
          })}
      </nav>
    </div>
  )
}

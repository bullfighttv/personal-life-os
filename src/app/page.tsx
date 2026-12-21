import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { createDemoState, type LifeOsState } from '@/lib/demo-data'
import { getZonedDateParts } from '@/lib/jalali'
import { LifeOsShell } from '@/components/life-os/LifeOsShell'

async function LifeOsLoader({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = (claimsData?.claims?.sub as string | undefined) ?? null
  const userEmail = (claimsData?.claims?.email as string | undefined) ?? null

  if (!userId) {
    return (
      <LifeOsShell
        userId={null}
        userEmail={null}
        initialState={createDemoState('demo-user')}
        initialTab={params?.tab}
      />
    )
  }

  const demo = createDemoState(userId)
  const todayIso = getZonedDateParts(new Date(), 'Asia/Tehran').isoDate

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

  const initialState: LifeOsState = {
    profile: profRes.data ?? { ...demo.profile, id: userId },
    preferences: prefRes.data ?? { ...demo.preferences, user_id: userId },
    modules: modRes.data && modRes.data.length > 0 ? modRes.data : demo.modules,
    tasks: taskRes.data ?? [],
    events: evRes.data ?? [],
    weeklySchedules: wkRes.data ?? [],
    goals: goalRes.data ?? [],
    habits: habRes.data ?? [],
    dailyCheckin: dcRes.data ?? {
      ...demo.dailyCheckin,
      user_id: userId,
      water_glasses: 0,
      sleep_hours: 0,
      move_minutes: 0,
    },
    notifications: notifRes.data ?? [],
    notificationSettings: nsRes.data ?? { ...demo.notificationSettings, user_id: userId },
    moduleEntries: meRes.data ?? [],
  }

  return (
    <LifeOsShell
      userId={userId}
      userEmail={userEmail}
      initialState={initialState}
      initialTab={params?.tab}
    />
  )
}

export default function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center text-sm"
          style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-muted)' }}
        >
          حیات‌نگار · Personal Life OS
        </div>
      }
    >
      <LifeOsLoader searchParams={searchParams} />
    </Suspense>
  )
}

import { NextResponse } from 'next/server'
import * as webpush from 'web-push'
import { createClient } from '@/lib/supabase/server'

export async function POST() {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const now = new Date()
  const { data: settings } = await supabase
    .from('notification_settings')
    .select('default_reminder_minutes, push_enabled')
    .eq('user_id', userId)
    .maybeSingle()

  const defaultMin = settings?.default_reminder_minutes ?? 15

  const [{ data: events }, { data: tasks }, { data: subs }] = await Promise.all([
    supabase
      .from('events')
      .select('id, title, starts_at, reminder_minutes')
      .eq('user_id', userId)
      .gte('starts_at', new Date(now.getTime() - 2 * 60000).toISOString())
      .lte('starts_at', new Date(now.getTime() + 65 * 60000).toISOString()),
    supabase
      .from('tasks')
      .select('id, title, due_at, reminder_minutes')
      .eq('user_id', userId)
      .eq('completed', false)
      .not('due_at', 'is', null)
      .gte('due_at', new Date(now.getTime() - 2 * 60000).toISOString())
      .lte('due_at', new Date(now.getTime() + 65 * 60000).toISOString()),
    supabase
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth_secret')
      .eq('user_id', userId)
      .eq('active', true),
  ])

  const candidates: Array<{
    title: string
    body: string
    category: 'event' | 'task'
    deep_link: string
    source_key: string
  }> = []

  for (const ev of events || []) {
    const lead = ev.reminder_minutes ?? defaultMin
    const diffMin = (new Date(ev.starts_at).getTime() - now.getTime()) / 60000
    if (diffMin <= lead && diffMin >= -2) {
      candidates.push({
        title: ev.title,
        body: `Reminder · ${Math.max(0, Math.round(diffMin))} min`,
        category: 'event',
        deep_link: '/?tab=weekly',
        source_key: `event:${ev.id}:${ev.starts_at.slice(0, 16)}`,
      })
    }
  }

  for (const t of tasks || []) {
    if (!t.due_at) continue
    const lead = t.reminder_minutes ?? defaultMin
    const diffMin = (new Date(t.due_at).getTime() - now.getTime()) / 60000
    if (diffMin <= lead && diffMin >= -2) {
      candidates.push({
        title: t.title,
        body: `Deadline · ${Math.max(0, Math.round(diffMin))} min`,
        category: 'task',
        deep_link: '/?tab=overview',
        source_key: `task:${t.id}:${t.due_at.slice(0, 16)}`,
      })
    }
  }

  let created = 0
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const priv = process.env.VAPID_PRIVATE_KEY
  const canPush = Boolean(settings?.push_enabled && pub && priv && subs && subs.length > 0)
  if (canPush && pub && priv) {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', pub, priv)
  }

  for (const item of candidates) {
    const { data: inserted } = await supabase
      .from('notifications')
      .upsert(
        {
          user_id: userId,
          title: item.title,
          body: item.body,
          category: item.category,
          deep_link: item.deep_link,
          source_key: item.source_key,
          scheduled_for: now.toISOString(),
          delivered_at: now.toISOString(),
          delivery_status: 'delivered',
          attempt_count: 1,
        },
        { onConflict: 'user_id,source_key', ignoreDuplicates: true }
      )
      .select('id')

    if (inserted && inserted.length > 0) {
      created += 1
      if (canPush && subs) {
        for (const s of subs) {
          await webpush
            .sendNotification(
              { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth_secret } },
              JSON.stringify({ title: item.title, body: item.body, url: item.deep_link, tag: item.source_key })
            )
            .catch(() => undefined)
        }
      }
    }
  }

  return NextResponse.json({ ok: true, checked: candidates.length, created })
}

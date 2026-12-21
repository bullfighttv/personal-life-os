import { NextResponse } from 'next/server'
import * as webpush from 'web-push'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const priv = process.env.VAPID_PRIVATE_KEY
  const subject = process.env.VAPID_SUBJECT || 'mailto:admin@example.com'
  if (!pub || !priv) {
    return NextResponse.json({ error: 'VAPID keys not configured on server' }, { status: 500 })
  }

  webpush.setVapidDetails(subject, pub, priv)

  const body = await request.json().catch(() => ({}))
  const lang = body?.lang === 'en' ? 'en' : 'fa'
  const title = lang === 'fa' ? 'آزمایش اعلان پوش حیات‌نگار' : 'LifeOS Push Check'
  const message =
    lang === 'fa'
      ? 'اعلان دستگاه روی این مرورگر فعال و متصل است'
      : 'Device push notifications are active on this browser'

  const { data: subs } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth_secret')
    .eq('user_id', userId)
    .eq('active', true)

  let sent = 0
  let failed = 0

  for (const sub of subs || []) {
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.p256dh, auth: sub.auth_secret },
        },
        JSON.stringify({
          title,
          body: message,
          url: '/?tab=notifications',
          tag: 'life-os-test',
        })
      )
      sent += 1
    } catch (err: unknown) {
      failed += 1
      const statusCode = (err as { statusCode?: number })?.statusCode
      if (statusCode === 404 || statusCode === 410) {
        await supabase
          .from('push_subscriptions')
          .update({ active: false })
          .eq('id', sub.id)
      }
    }
  }

  await supabase.from('notifications').insert({
    user_id: userId,
    title,
    body: message,
    category: 'system',
    deep_link: '/?tab=settings',
    delivery_status: 'delivered',
    attempt_count: 1,
    delivered_at: new Date().toISOString(),
  })

  return NextResponse.json({ ok: true, sent, failed })
}

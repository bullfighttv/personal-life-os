import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const endpoint = body?.subscription?.endpoint
  const p256dh = body?.subscription?.keys?.p256dh
  const authSecret = body?.subscription?.keys?.auth
  if (!endpoint || !p256dh || !authSecret) {
    return NextResponse.json({ error: 'Invalid push subscription payload' }, { status: 400 })
  }

  const { error } = await supabase.from('push_subscriptions').upsert(
    {
      user_id: userId,
      endpoint,
      p256dh,
      auth_secret: authSecret,
      device_label: body?.deviceLabel || 'Browser',
      user_agent: request.headers.get('user-agent') || null,
      platform: body?.platform || 'web',
      active: true,
      last_seen_at: new Date().toISOString(),
    },
    { onConflict: 'user_id,endpoint' }
  )

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  await supabase
    .from('notification_settings')
    .upsert({ user_id: userId, push_enabled: true }, { onConflict: 'user_id' })

  return NextResponse.json({ ok: true })
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { data: claimsData } = await supabase.auth.getClaims()
  const userId = claimsData?.claims?.sub
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)
  const endpoint = body?.endpoint
  if (endpoint) {
    await supabase
      .from('push_subscriptions')
      .update({ active: false })
      .eq('user_id', userId)
      .eq('endpoint', endpoint)
  }

  return NextResponse.json({ ok: true })
}

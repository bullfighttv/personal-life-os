'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Globe, Lock, Mail, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { t } from '@/lib/i18n'
import type { Language } from '@/lib/jalali'

export default function LoginPage() {
  const router = useRouter()
  const [lang, setLang] = useState<Language>('fa')
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const copy = t(lang)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setMessage(null)

    const supabase = createClient()

    if (mode === 'signin') {
      const { error: signInErr } = await supabase.auth.signInWithPassword({ email, password })
      if (signInErr) {
        setError(signInErr.message)
        setLoading(false)
        return
      }
      router.push('/')
      router.refresh()
      return
    }

    const { data, error: signUpErr } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() || email.split('@')[0] },
        emailRedirectTo: `${window.location.origin}/auth/confirm`,
      },
    })
    if (signUpErr) {
      setError(signUpErr.message)
      setLoading(false)
      return
    }

    if (data.session) {
      router.push('/')
      router.refresh()
      return
    }
    setMessage(copy.auth.checkEmail)
    setLoading(false)
  }

  async function handleMagicLink() {
    if (!email) return
    setLoading(true)
    setError(null)
    setMessage(null)
    const supabase = createClient()
    const { error: otpErr } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/confirm` },
    })
    if (otpErr) setError(otpErr.message)
    else setMessage(copy.auth.checkEmail)
    setLoading(false)
  }

  return (
    <div
      dir={lang === 'fa' ? 'rtl' : 'ltr'}
      className="min-h-screen flex items-center justify-center px-4 py-12"
      style={{ backgroundColor: 'var(--bg-canvas)', color: 'var(--text-primary)' }}
    >
      <div
        className="w-full max-w-md rounded-2xl border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center justify-between gap-4 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm transition-colors"
            style={{ color: 'var(--text-secondary)' }}
          >
            <ArrowLeft className="w-4 h-4 icon-directional" strokeWidth={1.5} />
            <span>{copy.auth.backToApp}</span>
          </Link>
          <button
            type="button"
            onClick={() => setLang((l) => (l === 'fa' ? 'en' : 'fa'))}
            className="inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-colors"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-elevated)',
            }}
          >
            <Globe className="w-4 h-4" strokeWidth={1.5} />
            <span>{lang === 'fa' ? 'English' : 'فارسی'}</span>
          </button>
        </div>

        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
              {copy.brand}
            </span>
          </div>
          <h1 className="text-xl font-semibold leading-snug">{copy.auth.title}</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            {copy.auth.subtitle}
          </p>
        </div>

        <div
          className="grid grid-cols-2 rounded-xl p-1 mb-6 border"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <button
            type="button"
            onClick={() => setMode('signin')}
            className="rounded-lg py-2 text-sm font-medium transition-colors"
            style={{
              backgroundColor: mode === 'signin' ? 'var(--bg-surface)' : 'transparent',
              color: mode === 'signin' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {copy.auth.signIn}
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className="rounded-lg py-2 text-sm font-medium transition-colors"
            style={{
              backgroundColor: mode === 'signup' ? 'var(--bg-surface)' : 'transparent',
              color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-secondary)',
            }}
          >
            {copy.auth.signUp}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                {copy.auth.fullName}
              </label>
              <div className="relative">
                <User
                  className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3"
                  style={{ color: 'var(--text-muted)' }}
                  strokeWidth={1.5}
                />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border ps-10 pe-3 py-2.5 text-sm outline-none"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              {copy.auth.email}
            </label>
            <div className="relative">
              <Mail
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3"
                style={{ color: 'var(--text-muted)' }}
                strokeWidth={1.5}
              />
              <input
                type="email"
                dir="ltr"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border ps-10 pe-3 py-2.5 text-sm text-end outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              {copy.auth.password}
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3"
                style={{ color: 'var(--text-muted)' }}
                strokeWidth={1.5}
              />
              <input
                type="password"
                dir="ltr"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border ps-10 pe-3 py-2.5 text-sm text-end outline-none"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </div>

          {error && (
            <p
              className="rounded-xl px-3 py-2 text-sm"
              style={{ backgroundColor: 'var(--danger-soft)', color: 'var(--danger)' }}
            >
              {error}
            </p>
          )}
          {message && (
            <p
              className="rounded-xl px-3 py-2 text-sm"
              style={{ backgroundColor: 'var(--emerald-soft)', color: 'var(--emerald)' }}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl py-2.5 text-sm font-medium transition-opacity disabled:opacity-60"
            style={{
              backgroundColor: 'var(--accent)',
              color: 'var(--accent-ink)',
            }}
          >
            {loading ? '...' : mode === 'signin' ? copy.auth.signIn : copy.auth.signUp}
          </button>

          <button
            type="button"
            disabled={loading || !email}
            onClick={handleMagicLink}
            className="w-full rounded-xl border py-2.5 text-sm transition-colors disabled:opacity-50"
            style={{
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
              backgroundColor: 'transparent',
            }}
          >
            {copy.auth.magicLink}
          </button>
        </form>
      </div>
    </div>
  )
}

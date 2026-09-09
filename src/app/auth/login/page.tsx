'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useUi } from '@/context/UiContext'
import { AuthShell, authField, authLabel } from '@/components/auth/AuthShell'

export default function LoginPage() {
  const router = useRouter()
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')

  // The address is filled in from last time. The session already lasts thirty
  // days, so this only bites after a sign-out — but retyping your own email to
  // get back into your own account is a small, repeated annoyance, and the
  // address is not a secret. The password is never stored.
  useEffect(() => {
    try {
      const last = localStorage.getItem('dn_last_email')
      if (last) setEmail(last)
    } catch {
      // Private windows and blocked site data throw on access; an empty field
      // is the correct fallback, not a crash.
    }
  }, [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Unchanged from the previous page: same endpoint, same payload, same redirect.
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pw }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok) {
      setError(String(json?.error ?? T('Connexion échouée', 'Login failed', 'فشل الدخول')))
      setLoading(false)
      return
    }
    try {
      localStorage.setItem('dn_last_email', email)
    } catch {}
    // A hard navigation, not router.push. A soft one keeps Next's router
      // cache, so the dashboard layout rendered for the PREVIOUS account is
      // reused: sign out of a student and into a teacher and you get the
      // student's nav and the student's face, with Explore still on the bar
      // for someone the middleware then redirects away from it. Changing
      // identity has to rebuild the whole tree.
      window.location.assign('/dashboard')
  }

  return (
    <AuthShell
      title={T('Content de vous revoir', 'Welcome back', 'مرحباً بعودتك')}
      sub={T('Reprenez là où vous en étiez.', 'Pick up where you left off.', 'تابع من حيث توقفت.')}
    >
      <form onSubmit={submit}>
        {error && (
          <div role="alert" style={{ padding: '10px 12px', marginBottom: 12, borderRadius: 12, border: '2px solid var(--ink)', background: 'color-mix(in srgb, var(--coral) 20%, transparent)', fontSize: 13, fontWeight: 700 }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: 10 }}>
          <div style={authLabel}>{T('Email', 'Email', 'البريد')}</div>
          <input type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="you@universite.dz" style={authField} />
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
            <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--fg-2)' }}>{T('Mot de passe', 'Password', 'كلمة السر')}</span>
            {/* This was a bare <span> painted in the accent colour: it looked
                like a link, and a student who had forgotten their password
                clicked it and nothing happened, with no other way back into
                their account. */}
            <Link href="/auth/forgot" style={{ fontSize: 12, color: 'var(--accent)' }}>
              {T('Oublié ?', 'Forgot?', 'نسيت؟')}
            </Link>
          </div>
          <input type="password" required autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)}
            placeholder="••••••••••" style={authField} />
        </div>

        <button type="submit" disabled={loading} className="btn"
          style={{ width: '100%', padding: 11, fontSize: 14, background: 'var(--tint)', color: 'var(--tint-fg)', borderRadius: '18px 8px 18px 8px', opacity: loading ? .7 : 1 }}>
          {loading ? T('Connexion…', 'Signing in…', '...جارٍ') : T('Se connecter', 'Sign in', 'دخول')}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '14px 0' }}>
          <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
          <span className="mono" style={{ fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>{T('ou', 'or', 'أو')}</span>
          <div style={{ flex: 1, height: 1, background: 'var(--line)' }} />
        </div>

        <p style={{ fontSize: 13, color: 'var(--fg-2)', textAlign: 'center', margin: '14px 0 0' }}>
          {T('Pas encore de compte ?', 'No account yet?', 'لا حساب بعد؟')}{' '}
          <Link href="/auth/register" style={{ fontWeight: 700 }}>{T('Créer un compte', 'Create one', 'أنشئ حساباً')}</Link>
        </p>
      </form>
    </AuthShell>
  )
}

'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useUi } from '@/context/UiContext'
import { AuthShell, authField, authLabel } from '@/components/auth/AuthShell'

/**
 * Ask for a recovery link.
 *
 * The confirmation never says whether the address exists — see the route for
 * why — so the screen after submitting is the same either way, and it says so
 * in as many words rather than implying an email is definitely on its way.
 */
export default function ForgotPage() {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  // Same courtesy as the login form: the address is not a secret, and someone
  // who has just failed to sign in should not have to type it twice.
  useEffect(() => {
    try {
      const last = localStorage.getItem('dn_last_email')
      if (last) setEmail(last)
    } catch {
      // Private windows throw on access; an empty field is the right fallback.
    }
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await fetch('/api/auth/forgot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    }).catch(() => null)
    setLoading(false)
    setSent(true)
  }

  if (sent) {
    return (
      <AuthShell
        title={T('Regardez vos emails', 'Check your email', 'تحقق من بريدك')}
        sub={T('Si un compte existe pour cette adresse, le lien est parti.',
               'If an account exists for that address, the link is on its way.',
               'إذا كان هناك حساب بهذا العنوان، فقد أُرسل الرابط.')}
      >
        <div style={{ padding: '12px 14px', borderRadius: 12, border: '2px solid var(--ink)', background: 'color-mix(in srgb, var(--mint) 20%, transparent)', fontSize: 13, fontWeight: 700, marginBottom: 14 }}>
          {email}
        </div>
        <p style={{ fontSize: 13, color: 'var(--fg-2)', lineHeight: 1.6, margin: '0 0 16px' }}>
          {T('Le lien est valable une heure et ne sert qu’une fois. Pensez aux spams.',
             'The link lasts an hour and works once. Check your spam folder.',
             'الرابط صالح لمدة ساعة ويُستعمل مرة واحدة. تحقق من البريد غير المرغوب.')}
        </p>
        <button type="button" onClick={() => setSent(false)} className="btn"
          style={{ width: '100%', padding: 11, fontSize: 14, background: 'var(--raised)', color: 'var(--fg)', borderRadius: '18px 8px 18px 8px' }}>
          {T('Essayer une autre adresse', 'Try another address', 'جرّب عنواناً آخر')}
        </button>
        <p style={{ fontSize: 13, color: 'var(--fg-2)', textAlign: 'center', margin: '14px 0 0' }}>
          <Link href="/auth/login" style={{ fontWeight: 700 }}>{T('Retour à la connexion', 'Back to sign in', 'العودة للدخول')}</Link>
        </p>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title={T('Mot de passe oublié', 'Forgot your password', 'نسيت كلمة السر')}
      sub={T('Nous vous enverrons un lien pour en choisir un nouveau.',
             'We’ll email you a link to choose a new one.',
             'سنرسل لك رابطاً لاختيار كلمة سر جديدة.')}
    >
      <form onSubmit={submit}>
        <div style={{ marginBottom: 14 }}>
          <div style={authLabel}>{T('Email', 'Email', 'البريد')}</div>
          <input type="email" required autoComplete="email" autoFocus value={email}
            onChange={(e) => setEmail(e.target.value)} placeholder="you@universite.dz" style={authField} />
        </div>

        <button type="submit" disabled={loading} className="btn"
          style={{ width: '100%', padding: 11, fontSize: 14, background: 'var(--tint)', color: 'var(--tint-fg)', borderRadius: '18px 8px 18px 8px', opacity: loading ? .7 : 1 }}>
          {loading
            ? T('Envoi…', 'Sending…', '...جارٍ')
            : T('Envoyer le lien', 'Send the link', 'أرسل الرابط')}
        </button>

        <p style={{ fontSize: 13, color: 'var(--fg-2)', textAlign: 'center', margin: '14px 0 0' }}>
          {T('Vous vous en souvenez ?', 'Remembered it?', 'تذكرتها؟')}{' '}
          <Link href="/auth/login" style={{ fontWeight: 700 }}>{T('Se connecter', 'Sign in', 'دخول')}</Link>
        </p>
      </form>
    </AuthShell>
  )
}

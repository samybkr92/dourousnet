'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useUi } from '@/context/UiContext'
import { AuthShell, authField, authLabel } from '@/components/auth/AuthShell'

type Ticket =
  | { kind: 'hash'; access: string; refresh: string }
  | { kind: 'token'; tokenHash: string }

/**
 * Choose a new password, having arrived from a recovery link.
 *
 * Where the credential lives in the URL depends on the project's email
 * template, so both places are read:
 *
 *   #access_token=…&refresh_token=…&type=recovery   Supabase redeemed the link
 *                                                   and handed over a session
 *   ?token_hash=…&type=recovery                     the link's own one-time
 *                                                   value, redeemed by us
 *
 * The fragment is stripped from the address bar as soon as it is read. It is
 * a live session token: leaving it there puts it in the history, in the title
 * of any bookmark, and in whatever the student pastes when they ask a friend
 * why the page looks odd.
 */
export default function ResetPage() {
  const router = useRouter()
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [ready, setReady] = useState(false)
  const [linkError, setLinkError] = useState('')

  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const query = new URLSearchParams(window.location.search)

    // Supabase reports a dead link in the fragment rather than as a status.
    const denied = hash.get('error_description') || query.get('error_description')

    const access = hash.get('access_token') ?? ''
    const refresh = hash.get('refresh_token') ?? ''
    const tokenHash = query.get('token_hash') ?? query.get('token') ?? ''

    if (access) setTicket({ kind: 'hash', access, refresh })
    else if (tokenHash) setTicket({ kind: 'token', tokenHash })
    else if (denied) setLinkError(denied)

    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname)
    }
    setReady(true)
  }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (pw !== pw2) {
      setError(T('Les deux mots de passe diffèrent.', 'The two passwords do not match.', 'كلمتا السر غير متطابقتين.'))
      return
    }
    setLoading(true)
    const res = await fetch('/api/auth/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        password: pw,
        lang,
        ...(ticket?.kind === 'token'
          ? { token_hash: ticket.tokenHash }
          : { access_token: (ticket as any)?.access, refresh_token: (ticket as any)?.refresh }),
      }),
    })
    const json = await res.json().catch(() => null)
    if (!res.ok) {
      const code = String(json?.error ?? '')
      setError(
        code === 'link_invalid' || code === 'missing_token'
          ? T('Ce lien a expiré ou a déjà servi. Demandez-en un nouveau.',
              'That link has expired or was already used. Ask for a new one.',
              'انتهت صلاحية الرابط أو استُعمل من قبل. اطلب رابطاً جديداً.')
          : code === 'same_password'
            ? T('Choisissez un mot de passe différent de l’ancien.',
                'Choose a password different from the old one.',
                'اختر كلمة سر مختلفة عن السابقة.')
            : code,
      )
      setLoading(false)
      return
    }
    // A hard navigation, not router.push. A soft one keeps Next's router
      // cache, so the dashboard layout rendered for the PREVIOUS account is
      // reused: sign out of a student and into a teacher and you get the
      // student's nav and the student's face, with Explore still on the bar
      // for someone the middleware then redirects away from it. Changing
      // identity has to rebuild the whole tree.
      window.location.assign('/dashboard')
  }

  // Nothing usable in the URL: an expired link, or someone who typed the path.
  if (ready && !ticket) {
    return (
      <AuthShell
        title={T('Lien expiré', 'Link expired', 'انتهت صلاحية الرابط')}
        sub={T('Un lien de récupération ne sert qu’une fois, pendant une heure.',
               'A recovery link works once, for one hour.',
               'رابط الاستعادة يُستعمل مرة واحدة ولمدة ساعة.')}
      >
        {linkError && (
          <div role="alert" style={{ padding: '10px 12px', marginBottom: 14, borderRadius: 12, border: '2px solid var(--ink)', background: 'color-mix(in srgb, var(--coral) 20%, transparent)', fontSize: 13, fontWeight: 700 }}>
            {linkError}
          </div>
        )}
        <Link href="/auth/forgot" className="btn"
          style={{ display: 'block', textAlign: 'center', width: '100%', padding: 11, fontSize: 14, background: 'var(--tint)', color: 'var(--tint-fg)', borderRadius: '18px 8px 18px 8px' }}>
          {T('Demander un nouveau lien', 'Ask for a new link', 'اطلب رابطاً جديداً')}
        </Link>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      title={T('Nouveau mot de passe', 'New password', 'كلمة سر جديدة')}
      sub={T('Choisissez-en un, et vous serez connecté directement.',
             'Choose one and you’ll be signed straight in.',
             'اخترها وسيتم دخولك مباشرة.')}
    >
      <form onSubmit={submit}>
        {error && (
          <div role="alert" style={{ padding: '10px 12px', marginBottom: 12, borderRadius: 12, border: '2px solid var(--ink)', background: 'color-mix(in srgb, var(--coral) 20%, transparent)', fontSize: 13, fontWeight: 700 }}>
            {error}
          </div>
        )}

        <div style={{ marginBottom: 10 }}>
          <div style={authLabel}>{T('Mot de passe', 'Password', 'كلمة السر')}</div>
          <input type="password" required minLength={8} autoComplete="new-password" autoFocus
            value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••••••" style={authField} />
        </div>

        <div style={{ marginBottom: 14 }}>
          <div style={authLabel}>{T('Confirmer', 'Confirm', 'تأكيد')}</div>
          <input type="password" required minLength={8} autoComplete="new-password"
            value={pw2} onChange={(e) => setPw2(e.target.value)} placeholder="••••••••••" style={authField} />
        </div>

        <button type="submit" disabled={loading || !ready} className="btn"
          style={{ width: '100%', padding: 11, fontSize: 14, background: 'var(--tint)', color: 'var(--tint-fg)', borderRadius: '18px 8px 18px 8px', opacity: loading ? .7 : 1 }}>
          {loading
            ? T('Enregistrement…', 'Saving…', '...جارٍ')
            : T('Enregistrer et se connecter', 'Save and sign in', 'احفظ وادخل')}
        </button>
      </form>
    </AuthShell>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUi } from '@/context/UiContext'
import { Avatar, seedAvatar } from '@/components/avatar/Avatar'

export type RosterRow = {
  id: string
  status: 'pending' | 'active' | 'declined'
  created_at: string
  student: { full_name?: string; level?: string; wilaya?: string; avatar?: any } | null
}

/**
 * A teacher's class.
 *
 * Admitting somebody here is what lets them read this teacher's lessons — the
 * courses_select policy checks for an active row — so these buttons are the
 * teaching relationship itself, not a notification to dismiss.
 */
export function Roster({ rows }: { rows: RosterRow[] }) {
  const { lang } = useUi()
  const router = useRouter()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)
  const locale = ar ? 'ar-DZ' : fr ? 'fr-DZ' : 'en-GB'

  const [busy, setBusy] = useState('')
  const [local, setLocal] = useState(rows)

  const pending = local.filter((r) => r.status === 'pending')
  const active = local.filter((r) => r.status === 'active')

  const act = async (id: string, next: 'active' | 'declined' | 'remove') => {
    if (busy) return
    setBusy(id)
    try {
      const res = await fetch('/api/enrollments', {
        method: next === 'remove' ? 'DELETE' : 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(next === 'remove' ? { id } : { id, status: next }),
      })
      if (res.ok) {
        setLocal((rs) =>
          next === 'remove'
            ? rs.filter((r) => r.id !== id)
            : rs.map((r) => (r.id === id ? { ...r, status: next } : r)),
        )
        router.refresh()
      }
    } catch {
      // Leave the row as it was rather than showing a change that did not happen.
    }
    setBusy('')
  }

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)',
    borderRadius: '26px 12px 26px 12px', boxShadow: 'var(--sh-accent)', padding: 22,
  }
  const kicker: React.CSSProperties = {
    fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)',
  }

  const person = (r: RosterRow) => (
    <>
      <span style={{ width: 38, height: 38, borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--ink)', display: 'grid', placeItems: 'center', flexShrink: 0, background: 'var(--surface)' }}>
        <Avatar {...(r.student?.avatar ?? seedAvatar(r.student?.full_name ?? 'x'))} size={36} />
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: 'block', fontWeight: 800, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {r.student?.full_name ?? '—'}
        </span>
        <span style={{ display: 'block', fontSize: 12, color: 'var(--fg-3)' }}>
          {[r.student?.level, r.student?.wilaya].filter(Boolean).join(' · ') || '—'}
        </span>
      </span>
    </>
  )

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%' }}>
      <section style={{ ...card, borderRadius: '40px 18px 40px 18px' }}>
        <div className="mono" style={kicker}>{T('Votre classe', 'Your class', 'قسمك')}</div>
        <h1 className="script" style={{ fontSize: 'clamp(34px,5vw,54px)', lineHeight: 1, margin: '6px 0 10px' }}>
          {active.length} {T(active.length === 1 ? 'élève' : 'élèves', active.length === 1 ? 'student' : 'students', 'طالب')}
        </h1>
        <p style={{ color: 'var(--fg-2)', margin: 0, fontSize: 15 }}>
          {pending.length > 0
            ? `${pending.length} ${T('demande(s) en attente', 'request(s) waiting', 'طلب في الانتظار')}`
            : T('Vos élèves voient vos cours. Les autres non.',
                'Your students can read your lessons. Nobody else can.',
                'طلابك يرون دروسك. لا أحد غيرهم.')}
        </p>
      </section>

      {pending.length > 0 && (
        <section style={card}>
          <div className="mono" style={kicker}>{T('Demandes', 'Requests', 'الطلبات')}</div>
          <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
            {pending.map((r) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: '2px solid var(--ink)', borderRadius: '16px 7px 16px 7px', background: 'var(--raised)', flexWrap: 'wrap' }}>
                {person(r)}
                <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>
                  {new Date(r.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
                </span>
                <span style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <button type="button" disabled={busy === r.id} onClick={() => act(r.id, 'active')} className="btn btn-primary btn-sm">
                    {T('Accepter', 'Accept', 'قبول')}
                  </button>
                  <button type="button" disabled={busy === r.id} onClick={() => act(r.id, 'declined')} className="btn btn-outline btn-sm">
                    {T('Refuser', 'Decline', 'رفض')}
                  </button>
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section style={card}>
        <div className="mono" style={kicker}>{T('Vos élèves', 'Your students', 'طلابك')}</div>
        {active.length === 0 ? (
          <p style={{ color: 'var(--fg-3)', fontSize: 14, margin: '14px 0 0' }}>
            {T('Personne pour l’instant. Un élève vous trouve depuis Explorer et demande à vous rejoindre.',
               'Nobody yet. A student finds you from Explore and asks to join.',
               'لا أحد بعد. يجدك الطالب من صفحة الاستكشاف ويطلب الانضمام.')}
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
            {active.map((r) => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', border: '2px solid var(--ink)', borderRadius: '16px 7px 16px 7px', background: 'var(--raised)', flexWrap: 'wrap' }}>
                {person(r)}
                <button type="button" disabled={busy === r.id} onClick={() => act(r.id, 'remove')} className="btn btn-outline btn-sm" style={{ flexShrink: 0 }}>
                  {T('Retirer', 'Remove', 'إزالة')}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

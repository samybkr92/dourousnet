'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useUi } from '@/context/UiContext'

/**
 * Ask a teacher to take you on.
 *
 * This is the act that makes their lessons visible: `courses_select` admits a
 * lesson to a student only when an `enrollments` row joins them to its author
 * and reads `active`. So this is not decoration over a catalogue everyone can
 * already see — before it, there is nothing to see.
 */
export function JoinTeacher({
  teacherId,
  status,
}: {
  teacherId: string
  /** The existing link, if any: pending, active or declined. */
  status?: 'pending' | 'active' | 'declined' | null
}) {
  const { lang } = useUi()
  const router = useRouter()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const [state, setState] = useState(status ?? null)
  const [busy, setBusy] = useState(false)

  const ask = async () => {
    if (busy || state) return
    setBusy(true)
    try {
      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teacherId }),
      })
      if (res.ok) {
        setState('pending')
        router.refresh()
      }
    } catch {
      // Leave the button as it was; the reader can try again.
    }
    setBusy(false)
  }

  if (state === 'active') {
    return (
      <span
        className="mono"
        style={{ fontSize: 10.5, fontWeight: 700, padding: '6px 11px', borderRadius: 999, border: '2px solid var(--ink)', background: 'color-mix(in srgb, var(--mint) 26%, var(--raised))' }}
      >
        ✓ {T('Votre professeur', 'Your teacher', 'أستاذك')}
      </span>
    )
  }

  if (state === 'pending') {
    return (
      <span
        className="mono"
        style={{ fontSize: 10.5, padding: '6px 11px', borderRadius: 999, border: '2px dashed var(--line-2)', color: 'var(--fg-3)' }}
      >
        {T('Demande envoyée', 'Request sent', 'أُرسل الطلب')}
      </span>
    )
  }

  if (state === 'declined') {
    return (
      <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>
        {T('Demande refusée', 'Request declined', 'رُفض الطلب')}
      </span>
    )
  }

  return (
    <button type="button" onClick={ask} disabled={busy} className="btn btn-primary btn-sm" style={{ flexShrink: 0 }}>
      {busy ? T('Envoi…', 'Sending…', '...جارٍ') : T('Demander à rejoindre', 'Ask to join', 'اطلب الانضمام')}
    </button>
  )
}

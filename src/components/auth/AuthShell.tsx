'use client'

import Link from 'next/link'
import { WILAYA_COUNT } from '@/lib/wilayas'
import { useEffect, useState, type ReactNode } from 'react'
import { useUi } from '@/context/UiContext'

/**
 * Auth split screen, rebuilt from the mockup's `isAuth` block.
 *
 * Left: a dark panel carrying the logo, the pitch and the proof stats.
 * Right: the form card. On phones the panel is dropped and the card fills
 * the screen — the mockup's 1fr/1fr grid is unreadable below ~860px.
 */
export function AuthShell({ title, sub, children }: { title: string; sub: string; children: ReactNode }) {
  const { lang, theme, setTheme, isRTL } = useUi()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)
  const uiTheme = mounted ? theme : 'dark'

  return (
    <div className="dn auth-grid" dir={isRTL ? 'rtl' : 'ltr'}
      style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: '100vh', overflow: 'hidden' }}>

      {/* ── Pitch panel ─────────────────────────────────────── */}
      <aside className="auth-panel"
        style={{ position: 'relative', background: 'var(--panel)', color: 'var(--panel-fg)', padding: '28px 34px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflow: 'hidden' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative' }}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ position: 'absolute', left: -5, right: -5, bottom: 1, height: 7, background: 'var(--amber)', transform: 'rotate(-1.6deg)', borderRadius: 2 }} />
            <span className="script" style={{ position: 'relative', fontSize: 28, lineHeight: 1.05, color: 'var(--panel-fg)' }}>
              dourous<span style={{ color: 'var(--pink)' }}>.</span>net
            </span>
          </span>
        </Link>

        <div style={{ position: 'relative', maxWidth: 420 }}>
          <div className="mono" style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--mint)', marginBottom: 18 }}>
            {T('La classe asynchrone', 'The asynchronous classroom', 'القسم غير المتزامن')}
          </div>
          <p className="script" style={{ fontSize: 30, lineHeight: 1.15, margin: '0 0 14px' }}>
            {T('Cours, fichiers et corrigés — au même endroit, pour chaque élève.',
               'Lessons, files and corrections — in one place, for every student you teach.',
               'الدروس والملفات والتصحيحات — في مكان واحد.')}
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {[T('Fini la chasse dans les groupes', 'No group-chat hunting', 'لا بحث في المجموعات'),
              T('Hors ligne une fois téléchargé', 'Works offline once downloaded', 'يعمل دون اتصال')].map((c) => (
              <span key={c} style={{ padding: '6px 12px', border: '1px solid var(--panel-line)', borderRadius: 999, fontSize: 12.5, color: 'var(--panel-fg-2)' }}>{c}</span>
            ))}
          </div>
        </div>

        <div className="mono" style={{ position: 'relative', display: 'flex', gap: 22, fontSize: 11, fontWeight: 600, color: 'var(--panel-fg-2)', flexWrap: 'wrap' }}>
          <span>150+ {T('enseignants', 'teachers', 'أستاذ')}</span>
          <span>2.4k {T('cours', 'lessons', 'درس')}</span>
          <span>{WILAYA_COUNT} {T('wilayas', 'wilayas', 'ولاية')}</span>
        </div>
      </aside>

      {/* ── Form card ───────────────────────────────────────── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, overflow: 'hidden' }}>
        <div className="auth-card" style={{ width: '100%', maxWidth: 390, maxHeight: 'calc(100vh - 40px)', overflowY: 'auto', border: '2.5px solid var(--ink)', background: 'var(--glass-bg)', borderRadius: '32px 14px 32px 14px', padding: '22px 26px', boxShadow: '6px 6px 0 0 var(--ink)' }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 3, marginBottom: 8 }}>
            {(['dark', 'grey', 'light'] as const).map((t) => (
              <button key={t} onClick={() => setTheme(t)} title={t} aria-label={t} aria-pressed={uiTheme === t}
                style={{ width: 28, height: 28, display: 'grid', placeItems: 'center', border: '1px solid var(--line)', borderRadius: 9, cursor: 'pointer', color: uiTheme === t ? 'var(--tint-fg)' : 'var(--fg-2)', background: uiTheme === t ? 'var(--tint)' : 'transparent' }}>
                {t === 'dark' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" /></svg>}
                {t === 'grey' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" /></svg>}
                {t === 'light' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>}
              </button>
            ))}
          </div>

          <h1 className="script" style={{ fontSize: 34, lineHeight: 1.1, margin: '0 0 4px' }}>{title}</h1>
          <p style={{ fontSize: 13.5, color: 'var(--fg-2)', margin: '0 0 16px' }}>{sub}</p>
          {children}
        </div>
      </div>
    </div>
  )
}

/** Field styling shared by both auth forms, matching the mockup's inputs. */
export const authField: React.CSSProperties = {
  width: '100%', padding: '9px 12px', border: '2px solid var(--ink)',
  borderRadius: 12, background: 'var(--surface)', fontSize: 13.5, outline: 'none',
}
export const authLabel: React.CSSProperties = {
  fontSize: 12, fontWeight: 700, color: 'var(--fg-2)', marginBottom: 4,
}

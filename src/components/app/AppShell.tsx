'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useUi } from '@/context/UiContext'
import { Avatar, seedAvatar, type AvatarConfig } from '@/components/avatar/Avatar'

/**
 * Application shell, rebuilt from the mockup's `isApp` block.
 *
 * The mockup uses a single sticky top bar — not the sidebar the previous app
 * had — carrying the nav pill group, streak, theme, notifications, the tint
 * picker and the avatar.
 */

const NAV = [
  { key: 'dash', href: '/dashboard', fr: 'Tableau', en: 'Dashboard', ar: 'لوحة',
    icon: <><rect x="3" y="3" width="7.5" height="7.5" rx="1.3" /><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.3" /><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.3" /><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.3" /></> },
  { key: 'explore', href: '/dashboard/teachers', fr: 'Explorer', en: 'Explore', ar: 'استكشاف',
    icon: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.6-3.6" /></>, role: 'student' as const },
  { key: 'mine', href: '/dashboard/sessions', fr: 'Mes cours', en: 'My lessons', ar: 'دروسي',
    icon: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M9 8h6M9 12h4" /></>, role: 'teacher' as const },
  { key: 'class', href: '/dashboard/students', fr: 'Mes élèves', en: 'My students', ar: 'طلابي',
    icon: <><circle cx="9" cy="8" r="3.2" /><path d="M2.8 19a6.4 6.4 0 0 1 12.4 0" /><path d="M16 5.6a3.2 3.2 0 0 1 0 6.2M17.5 19a6 6 0 0 0-1.8-4.3" /></>, role: 'teacher' as const },
  { key: 'planner', href: '/dashboard/planner', fr: 'Planning', en: 'Planner', ar: 'المخطط',
    icon: <><rect x="3.5" y="4.5" width="17" height="16" rx="2.2" /><path d="M3.5 9.5h17M8 3v3M16 3v3" /></> },
  { key: 'library', href: '/dashboard/library', fr: 'Bibliothèque', en: 'Library', ar: 'المكتبة',
    icon: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5" /></> },
  { key: 'profile', href: '/dashboard/profile', fr: 'Profil', en: 'Profile', ar: 'الملف',
    icon: <><circle cx="12" cy="8" r="3.4" /><path d="M4.8 20a7.4 7.4 0 0 1 14.4 0" /></> },
]

export type Notif = { id: string; icon: string; title: string; sub: string; time: string; unread: boolean; tone: string }

export function AppShell({
  children,
  me,
  streak = 7,
  notifs = [],
  isTeacher = false,
}: {
  children: React.ReactNode
  me: { name: string; avatar?: Partial<AvatarConfig> }
  streak?: number
  notifs?: Notif[]
  isTeacher?: boolean
}) {
  const { lang, setLang, theme, setTheme, tint, setTint, TINTS, isRTL } = useUi()
  const path = usePathname()
  const router = useRouter()
  const [notifOpen, setNotifOpen] = useState(false)
  const [tab, setTab] = useState<'all' | 'unread'>('all')
  const [mounted, setMounted] = useState(false)
  // On a phone the language, theme, tint and sign-out controls move behind a
  // single button; there is no room for nine of them across a 375px bar.
  const [moreOpen, setMoreOpen] = useState(false)
  const panel = useRef<HTMLDivElement>(null)
  const morePanel = useRef<HTMLDivElement>(null)

  useEffect(() => setMounted(true), [])

  // Close the settings sheet on outside click or Escape, as the notifications
  // panel does.
  useEffect(() => {
    if (!moreOpen) return
    const onDown = (e: MouseEvent) => {
      if (morePanel.current && !morePanel.current.contains(e.target as Node)) setMoreOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMoreOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [moreOpen])

  // Route changes should not leave a sheet hanging open over the new page.
  useEffect(() => { setMoreOpen(false); setNotifOpen(false) }, [path])

  // Close the notification panel on outside click or Escape.
  useEffect(() => {
    if (!notifOpen) return
    const onDown = (e: MouseEvent) => {
      if (panel.current && !panel.current.contains(e.target as Node)) setNotifOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setNotifOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [notifOpen])

  const uiTint = mounted ? tint : '#9B5CFF'
  const uiTheme = mounted ? theme : 'dark'
  const av = me.avatar ?? seedAvatar(me.name)
  const shown = tab === 'unread' ? notifs.filter((n) => n.unread) : notifs
  const hasUnread = notifs.some((n) => n.unread)

  const glass = { border: '1px solid var(--glass-border)', background: 'var(--glass-bg)' }
  const chip = (active: boolean) => ({
    display: 'flex', alignItems: 'center', gap: 7, padding: '8px 13px', borderRadius: 12,
    cursor: 'pointer', fontSize: 13,
    fontWeight: active ? 800 : 600,
    color: active ? 'var(--tint-fg, #fff)' : 'var(--fg-2)',
    background: active ? 'var(--tint)' : 'transparent',
  })

  return (
    // `app` marks this as the application shell rather than the marketing
    // page. Both are `.dn`, so the landing page's hand-drawn card tilt was
    // being applied to every panel in the dashboard as well — see marketing.css.
    <div className="dn app" dir={isRTL ? 'rtl' : 'ltr'} style={{ minHeight: '100vh' }}>
      {/* The bar takes the panels' colour. It was --glass-bg-2, a step darker
          than --surface, so the top of every screen was a different shade from
          everything under it. */}
      <header style={{ position: 'sticky', top: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 9, padding: '11px 14px', background: 'var(--surface)', borderBottom: '3px solid var(--ink)', flexWrap: 'wrap' }}>
        <Link href="/" className="app-logo" style={{ display: 'flex', alignItems: 'center', gap: 9, flexShrink: 0 }}>
          <span style={{ position: 'relative', display: 'inline-block' }}>
            <span style={{ position: 'absolute', left: -5, right: -5, bottom: 1, height: 7, background: 'var(--amber)', transform: 'rotate(-1.6deg)', borderRadius: 2 }} />
            <span className="script" style={{ position: 'relative', fontSize: 27, lineHeight: 1.05, color: 'var(--fg)' }}>
              dourous<span style={{ color: 'var(--pink)' }}>.</span>net
            </span>
          </span>
        </Link>

        <nav className="app-nav" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: 4, borderRadius: 16, flexShrink: 0, ...glass }}>
          {/* A teacher browsing a directory of teachers, with no way to reach
              their own lessons, was the same five items a student gets. The
              nav differs by role now: students explore teachers, teachers get
              their own material. */}
          {NAV.filter((n) => !n.role || (n.role === 'teacher') === isTeacher).map((n) => {
            const active = n.href === '/dashboard' ? path === '/dashboard' : path.startsWith(n.href)
            const label = lang === 'fr' ? n.fr : n.en
            return (
              <Link key={n.key} href={n.href} style={chip(active)}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{n.icon}</svg>
                <span className="nav-label">{label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="app-lang" style={{ display: 'flex', alignItems: 'center', gap: 2, padding: 3, borderRadius: 12, flexShrink: 0, ...glass }}>
          {(['fr', 'en'] as const).map((l) => (
            <button key={l} onClick={() => setLang(l)} aria-pressed={mounted ? lang === l : l === 'fr'}
              style={{ padding: '6px 9px', border: 'none', borderRadius: 9, fontSize: 11.5, fontWeight: 700, cursor: 'pointer', color: lang === l ? 'var(--tint-fg,#fff)' : 'var(--fg-2)', background: lang === l ? 'var(--tint)' : 'transparent' }}>
              {l.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Streak */}
        <div className="app-streak" title={`${streak}`} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 10px 5px 6px', borderRadius: 999, background: 'color-mix(in srgb, var(--pink) 16%, transparent)', flexShrink: 0 }}>
          <span style={{ width: 16, height: 16, borderRadius: '50%', background: 'var(--pink)' }} />
          <span className="mono" style={{ fontSize: 12, fontWeight: 700, color: 'var(--pink)' }}>{streak}</span>
        </div>

        <div className="app-theme" style={{ display: 'flex', alignItems: 'center', gap: 3, padding: 3, borderRadius: 12, flexShrink: 0, ...glass }}>
          {(['dark', 'grey', 'light'] as const).map((t) => (
            <button key={t} onClick={() => setTheme(t)} title={t} aria-label={t} aria-pressed={uiTheme === t}
              style={{ width: 26, height: 26, display: 'grid', placeItems: 'center', border: 'none', borderRadius: 8, cursor: 'pointer', color: uiTheme === t ? 'var(--tint-fg)' : 'var(--fg-2)', background: uiTheme === t ? 'var(--tint)' : 'transparent' }}>
              {t === 'dark' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" /></svg>}
              {t === 'grey' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" /></svg>}
              {t === 'light' && <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>}
            </button>
          ))}
        </div>

        {/* Notifications */}
        <div ref={panel} className="app-notif" style={{ position: 'relative', flexShrink: 0 }}>
          <button onClick={() => setNotifOpen((v) => !v)} aria-expanded={notifOpen} aria-label="Notifications"
            style={{ position: 'relative', width: 34, height: 34, display: 'grid', placeItems: 'center', borderRadius: 12, cursor: 'pointer', color: 'var(--fg-2)', ...glass }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M18 8a6 6 0 1 0-12 0c0 7-2.5 8-2.5 8h17S18 15 18 8" /><path d="M13.7 20a2 2 0 0 1-3.4 0" /></svg>
            {hasUnread && <span style={{ position: 'absolute', top: 5, insetInlineEnd: 6, width: 6, height: 6, borderRadius: '50%', background: 'var(--coral)' }} />}
          </button>

          {notifOpen && (
            <div style={{ position: 'absolute', top: 'calc(100% + 10px)', insetInlineEnd: 0, width: 'min(360px, 90vw)', background: 'var(--raised)', border: '2.5px solid var(--ink)', borderRadius: '8px 26px 26px 26px', boxShadow: '6px 8px 0 0 var(--ink)', overflow: 'hidden', zIndex: 70 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '1px solid var(--line)' }}>
                <span style={{ fontSize: 14.5, fontWeight: 800 }}>Notifications</span>
                <div style={{ display: 'flex', gap: 1, border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden' }}>
                  {(['all', 'unread'] as const).map((t) => (
                    <button key={t} onClick={() => setTab(t)}
                      style={{ padding: '5px 10px', border: 'none', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', color: tab === t ? 'var(--tint-fg,#fff)' : 'var(--fg-2)', background: tab === t ? 'var(--tint)' : 'transparent' }}>
                      {t === 'all' ? (lang === 'fr' ? 'Toutes' : 'All') : (lang === 'fr' ? 'Non lues' : 'Unread')}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                {shown.length === 0 && (
                  <div style={{ padding: 26, textAlign: 'center', color: 'var(--fg-3)', fontSize: 13 }}>
                    {lang === 'fr' ? 'Rien pour le moment.' : 'Nothing yet.'}
                  </div>
                )}
                {shown.map((n) => (
                  <div key={n.id} style={{ display: 'flex', gap: 11, padding: '13px 16px', borderBottom: '1px solid var(--line)', background: n.unread ? 'color-mix(in srgb, var(--tint) 8%, transparent)' : 'transparent' }}>
                    <div style={{ width: 30, height: 30, borderRadius: 12, background: `color-mix(in srgb, var(--${n.tone}) 22%, transparent)`, color: `var(--${n.tone})`, display: 'grid', placeItems: 'center', flexShrink: 0, fontSize: 14 }}>{n.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12.5, lineHeight: 1.4 }}><strong>{n.title}</strong></div>
                      <div style={{ fontSize: 11.5, color: 'var(--fg-3)', marginTop: 1 }}>{n.sub}</div>
                      <div className="mono" style={{ fontSize: 10, color: 'var(--fg-3)', marginTop: 4 }}>{n.time}</div>
                    </div>
                    {n.unread && <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--coral)', flexShrink: 0, marginTop: 4 }} />}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Twenty-four swatches in a flex row came to 475px of bar. Two rows
            of twelve carry the same choices in a fifth of the width, and
            twelve is an exact divisor so neither row is short. */}
        <div className="app-tint" style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 14px)', gap: 4, padding: '5px 7px', borderRadius: 12, flexShrink: 0, border: '1px solid var(--glass-border)' }}>
          {TINTS.map((t2) => (
            <button key={t2.c} onClick={() => setTint(t2.c)} title={t2.name} aria-label={t2.name} aria-pressed={uiTint === t2.c}
              style={{ width: 14, height: 14, padding: 0, borderRadius: '5px 2px 5px 2px', background: t2.c, border: '1.5px solid var(--ink)', boxShadow: uiTint === t2.c ? '0 0 0 2.5px var(--fg)' : 'none', cursor: 'pointer' }} />
          ))}
        </div>

        {/* Phone-only: everything that will not fit across a 375px bar lives
            behind one button. Hidden on desktop, where the controls above are
            shown inline instead. */}
        <div ref={morePanel} className="app-more" style={{ position: 'relative', flexShrink: 0 }}>
          <button onClick={() => setMoreOpen((v) => !v)} aria-expanded={moreOpen}
            aria-label={lang === 'fr' ? 'Réglages' : 'Settings'}
            style={{ width: 34, height: 34, display: 'grid', placeItems: 'center', borderRadius: 12, cursor: 'pointer', color: 'var(--fg-2)', ...glass }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </button>

          {moreOpen && (
            <div style={{ position: 'absolute', top: 'calc(100% + 10px)', insetInlineEnd: 0, width: 'min(300px, calc(100vw - 28px))', background: 'var(--raised)', border: '2.5px solid var(--ink)', borderRadius: '8px 26px 26px 26px', boxShadow: '6px 8px 0 0 var(--ink)', padding: 16, zIndex: 70, display: 'grid', gap: 16 }}>
              {/* Language and theme stay in the bar on desktop, so the sheet
                  only repeats them where the bar has dropped them. */}
              <div className="sheet-phone-only" style={{ display: 'grid', gap: 7 }}>
                <span className="mono" style={{ fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
                  {lang === 'fr' ? 'Langue' : 'Language'}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['fr', 'en'] as const).map((l) => (
                    <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
                      style={{ flex: 1, padding: '9px 0', border: '2px solid var(--ink)', borderRadius: 10, fontSize: 12.5, fontWeight: 800, cursor: 'pointer',
                        color: lang === l ? 'var(--tint-fg,#fff)' : 'var(--fg-2)', background: lang === l ? 'var(--tint)' : 'var(--glass-bg)' }}>
                      {l.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sheet-phone-only" style={{ display: 'grid', gap: 7 }}>
                <span className="mono" style={{ fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
                  {lang === 'fr' ? 'Apparence' : 'Appearance'}
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {(['dark', 'grey', 'light'] as const).map((t2) => (
                    <button key={t2} onClick={() => setTheme(t2)} aria-pressed={uiTheme === t2}
                      style={{ flex: 1, padding: '9px 0', border: '2px solid var(--ink)', borderRadius: 10, fontSize: 12, fontWeight: 700, cursor: 'pointer',
                        color: uiTheme === t2 ? 'var(--tint-fg,#fff)' : 'var(--fg-2)', background: uiTheme === t2 ? 'var(--tint)' : 'var(--glass-bg)' }}>
                      {t2 === 'dark' ? (lang === 'fr' ? 'Sombre' : 'Dark')
                        : t2 === 'grey' ? (lang === 'fr' ? 'Gris' : 'Grey')
                        : (lang === 'fr' ? 'Clair' : 'Light')}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'grid', gap: 7 }}>
                <span className="mono" style={{ fontSize: 10, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
                  {lang === 'fr' ? 'Couleur' : 'Colour'}
                </span>
                {/* This was repeat(TINTS.length, 1fr) — one column per colour,
                    which was fine at eight and produced twenty-six 3px dots on
                    a single line once the set grew. Fixed columns now: six on a
                    phone, eight and twelve wider, all exact divisors of
                    twenty-four, so every row is full. */}
                <div className="tint-grid">
                  {TINTS.map((t2) => (
                    <button key={t2.c} onClick={() => setTint(t2.c)} title={t2.name} aria-label={t2.name} aria-pressed={uiTint === t2.c}
                      style={{ width: '100%', aspectRatio: '1', padding: 0, borderRadius: '8px 3px 8px 3px', background: t2.c, border: '2px solid var(--ink)',
                        boxShadow: uiTint === t2.c ? '0 0 0 3px var(--fg)' : 'none', cursor: 'pointer' }} />
                  ))}
                </div>
              </div>

              <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); try { localStorage.removeItem('dn_last_email') } catch {} ; window.location.assign('/') }}
                className="sheet-phone-only"
                style={{ padding: '11px 0', border: '2px solid var(--ink)', borderRadius: 10, fontSize: 13, fontWeight: 800, cursor: 'pointer',
                  color: 'var(--fg)', background: 'color-mix(in srgb, var(--coral) 22%, transparent)' }}>
                {lang === 'fr' ? 'Déconnexion' : 'Log out'}
              </button>
            </div>
          )}
        </div>

        <Link href="/dashboard/profile" aria-label={me.name} className="app-avatar"
          style={{ width: 34, height: 34, borderRadius: 11, background: 'var(--raised)', border: '2px solid var(--ink)', overflow: 'hidden', flexShrink: 0, display: 'grid', placeItems: 'center' }}>
          <Avatar {...av} size={32} />
        </Link>

        <button onClick={async () => { await fetch('/api/auth/logout', { method: 'POST' }); try { localStorage.removeItem('dn_last_email') } catch {} ; window.location.assign('/') }}
          className="app-logout"
          aria-label={lang === 'fr' ? 'Déconnexion' : 'Log out'} title={lang === 'fr' ? 'Déconnexion' : 'Log out'}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--fg-3)', display: 'flex', flexShrink: 0, padding: 4 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" style={{ transform: isRTL ? 'scaleX(-1)' : undefined }}><path d="M15 17l5-5-5-5M20 12H9M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" /></svg>
        </button>
      </header>

      <main style={{ padding: '28px 30px', maxWidth: 1400, margin: '0 auto', display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        {children}
      </main>
    </div>
  )
}

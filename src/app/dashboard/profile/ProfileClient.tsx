'use client'
import { useState } from 'react'
import { WILAYAS } from '@/lib/wilayas'
import { useRouter } from 'next/navigation'
import { Loader2, CheckCircle, User, Mail, GraduationCap, MapPin, Calendar, BookOpen, Star, FileText, TriangleAlert } from 'lucide-react'
import { useUi } from '@/context/UiContext'
import { AvatarComposer } from '@/components/app/AvatarComposer'
import { Avatar, DEFAULT_AVATAR, seedAvatar, type AvatarConfig } from '@/components/avatar/Avatar'
import { bannerStyle } from '@/components/avatar/banner'

const LEVELS = ['Primaire','Moyen (CEM)','Lycée','Université'];

const SPECIALTIES = ['Mathématiques','Physique-Chimie','Français','Anglais','Informatique','Chimie','Sciences Naturelles','Histoire-Géographie','Sciences islamiques'];

export default function ProfileClient({ profile, user, courseCount = 0 }: { profile: any | null; user: any; courseCount?: number }) {
  const { t, tData, isRTL, lang } = useUi()
  const router = useRouter()
  // No local font here any more. Every element on this page set
  // fontFamily to var(--font) — Patrick Hand — while every other screen in
  // the shell inherits .dn's Kalam, so the profile was the one page in a
  // different typeface. It inherits like the rest now.
  const isTeacher = profile?.role === 'teacher'

  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saved,   setSaved]   = useState(false)
  const [error,   setError]   = useState('')

  const fallbackName = profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || ''

  // Falls back to a face derived from the name, so an account that has never
  // opened the composer still shows a stable character rather than a blank.
  const [avatar, setAvatar] = useState<AvatarConfig>(
    () => ({ ...DEFAULT_AVATAR, ...(profile?.avatar ?? seedAvatar(fallbackName || 'dourous')) }),
  )

  // What is actually in the database, so the builder can tell you whether what
  // you are looking at has been saved. Compared as JSON: the config is a flat
  // object of primitives, so this is exact and costs nothing at this size.
  const [savedAvatar, setSavedAvatar] = useState(() => JSON.stringify(profile?.avatar ?? null))
  const [avatarBusy, setAvatarBusy]   = useState(false)
  const [avatarSaved, setAvatarSaved] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const avatarDirty = JSON.stringify(avatar) !== savedAvatar

  const saveAvatar = async () => {
    setAvatarBusy(true); setAvatarError('')
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setAvatarError(String(json?.error ?? t('profile', 'avatarSaveFailed')))
        setAvatarBusy(false)
        return
      }
      setSavedAvatar(JSON.stringify(avatar))
      setAvatarSaved(true)
      // The cover, the header face and every list elsewhere read the saved row.
      router.refresh()
    } catch {
      setAvatarError(t('profile', 'avatarSaveFailed'))
    }
    setAvatarBusy(false)
  }

  const [form, setForm] = useState({
    fullName:       fallbackName,
    bio:            profile?.bio || '',
    wilaya:         profile?.wilaya || 'Alger',
    level:          profile?.level || 'Lycée',
    specialty:      profile?.specialty || 'Mathématiques',
    experience:     String(profile?.experience_years || 0),
  })

  const up = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: form.fullName,
          bio: form.bio,
          wilaya: form.wilaya,
          level: isTeacher ? undefined : form.level,
          specialty: isTeacher ? form.specialty : undefined,
          experience_years: isTeacher ? Number(form.experience) : undefined,
          avatar,
        })
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Failed to save')
        setLoading(false)
        return
      }
      setSaved(true); setEditing(false)
      // This request carries the avatar too, so the builder's "unsaved" mark
      // has to clear with it — otherwise saving here leaves it claiming there
      // are still changes to save.
      setSavedAvatar(JSON.stringify(avatar))
      router.refresh()
    } catch(err) {
      setError('Network error')
    }
    setLoading(false)
    setTimeout(() => setSaved(false), 3500)
  }

  const deleteAccount = async () => {
    const roleLabel = t('auth', isTeacher ? 'teacher' : 'student')
    const confirmed = window.confirm(`${t('profile', 'deleteConfirm')} ${roleLabel}?`)
    if (!confirmed) return
    setLoading(true)
    const res = await fetch('/api/auth/delete', { method: 'POST' })
    if (!res.ok) {
      alert(t('profile', 'deleteError') || 'Failed to delete account')
      setLoading(false)
      return
    }

    try {
      localStorage.removeItem('dn_teacher_ratings')
      localStorage.removeItem('dn_lang')
      localStorage.removeItem('dn_theme')
      localStorage.removeItem('dn_accent')
    } catch {}

    router.replace('/auth/login')
  }

  const inital = form.fullName?.charAt(0)?.toUpperCase() ?? '?'
  const joined = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(lang === 'fr' ? 'fr-DZ' : lang === 'ar' ? 'ar-DZ' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : '—'

  return (
    <div dir={isRTL ? 'rtl' : 'ltr'} style={{ display: 'grid', gap: '1.25rem' }}>

      {/* ── Cover ──────────────────────────────────────────────────
          The page used to be a page title, then a 220px column beside a
          composer, then the edit card wrapping underneath it — which left a
          column of blank screen the height of the form. A cover carries the
          identity across the full width and the two panels below fill the
          rest, so there is no leftover. The chosen background lives here,
          which is what a profile background is: the banner, not a disc behind
          the face. */}
      <section className="fade-up" style={{
        border: '1px solid var(--border)', borderRadius: 'var(--r-2xl)', overflow: 'hidden',
        background: 'var(--bg-alt)', boxShadow: 'var(--shadow-md)',
      }}>
        {/* The chosen banner, full width. */}
        <div className="profile-banner" style={{ ...bannerStyle(avatar.banner), height: 132, borderBottom: '1px solid var(--border)' }} />

        <div className="profile-cover" style={{ padding: '0 1.8rem 1.5rem', marginTop: -46 }}>
          <div className="profile-id" style={{ display: 'flex', alignItems: 'flex-end', gap: '1.1rem', flexWrap: 'wrap' }}>
            {/* The character was rendered at 100px inside a 96px opening — the
                4px border eats into the 104 — so its edges were clipped by the
                frame. And the head's centre sits at 43% of the avatar's box,
                not 50%, because the grid leaves room for shoulders below; in a
                circle that reads as the figure sitting high. .avatar-fit sizes
                it to the opening and nudges it down so the head lands on the
                circle's centre. */}
            <div className="avatar-fit" style={{
              width: 104, height: 104, borderRadius: '50%', overflow: 'hidden', flexShrink: 0,
              border: '4px solid var(--bg-alt)',
              // The chosen banner, not a flat panel colour. The cover strip
              // above already carries it and so does the builder's preview, so
              // a plain disc here was the one place the character sat on
              // something the wearer had not picked.
              ...bannerStyle(avatar.banner),
            }}>
              <Avatar {...avatar} size={96} bg="transparent" title={form.fullName} />
            </div>

            <div style={{ flex: 1, minWidth: 220, paddingBottom: '.35rem' }}>
              <p className="kicker" style={{ margin: '0 0 .2rem' }}>{t('profile', 'subtitle')}</p>
              <h1 className="script" style={{ fontSize: '2.1rem', fontWeight: 400, lineHeight: 1.05, margin: '0 0 .45rem', wordBreak: 'break-word' }}>
                {form.fullName}
              </h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.55rem', flexWrap: 'wrap' }}>
                <span className={isTeacher ? 'badge badge-teacher' : 'badge badge-student'} style={{ fontSize: '.67rem' }}>
                  {t('auth', isTeacher ? 'teacher' : 'student')}
                </span>
                {isTeacher && (
                  profile?.rating != null && Number(profile.rating) > 0 ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '.3rem', fontSize: '.8rem', fontWeight: 700 }}>
                      <Star size={13} fill="#f59e0b" color="#f59e0b" />
                      {Number(profile.rating).toFixed(1)} / 5
                    </span>
                  ) : (
                    <span style={{ fontSize: '.76rem', color: 'var(--text-3)' }}>{t('teachers', 'notRated')}</span>
                  )
                )}
                {isTeacher && <span style={{ fontSize: '.76rem', color: 'var(--text-3)' }}>{courseCount} {t('profile', 'coursesLabel')}</span>}
              </div>
            </div>
          </div>

          {/* The facts, on one line instead of stacked down a narrow column. */}
          <div className="profile-facts" style={{ display: 'flex', gap: '1.4rem', flexWrap: 'wrap', marginTop: '1.1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
            {[
              { icon: Mail,     val: profile?.email },
              { icon: MapPin,   val: form.wilaya },
              { icon: Calendar, val: joined },
              isTeacher ? { icon: BookOpen, val: tData(form.specialty) } : { icon: GraduationCap, val: tData(form.level) },
            ].map(({ icon: Icon, val }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '.45rem', minWidth: 0 }}>
                <Icon size={13} style={{ color: 'var(--text-3)', flexShrink: 0 }} />
                <span style={{ fontSize: '.82rem', color: 'var(--text-2, var(--text-3))', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{val}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── The builder gets the full width ──────────────────────
          It was one of two half-width panels, so its options were squeezed
          into a narrow column and the panel grew downwards instead of across —
          a tall thin list beside a tall thin form. Across the whole page the
          swatches lay out in wide rows and the panel is a third of the height. */}
      <div className="fade-up d1" style={{ display: 'grid', gap: '1.25rem' }}>

        {/* Character composer */}
        <div className="card dn composer-card" style={{ padding: '1.5rem' }}>
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '0 0 .25rem' }}>
            {t('profile', 'avatarTitle')}
          </h2>
          <p style={{ fontSize: '.85rem', color: 'var(--text-3)', margin: '0 0 1.25rem' }}>
            {t('profile', 'avatarSub')}
          </p>
          <AvatarComposer value={avatar} onChange={setAvatar} />

          {/* This card had no save control of any kind. The only Save on the
              page lives inside Personal Information, behind its Edit button,
              so you could rebuild your character, read "save to apply it
              everywhere", and find nothing to press — the changes were state
              and died on the next navigation. */}
          <div className="profile-save-row" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            gap: '1rem', flexWrap: 'wrap',
            marginTop: '1.4rem', paddingTop: '1.2rem', borderTop: '1px solid var(--border)',
          }}>
            <p style={{ fontSize: '.8rem', color: 'var(--text-3)', margin: 0 }}>
              {avatarError
                ? avatarError
                : avatarDirty
                  ? t('profile', 'avatarUnsaved')
                  : t('profile', 'avatarHint')}
            </p>
            <button
              type="button"
              onClick={saveAvatar}
              disabled={avatarBusy || !avatarDirty}
              className={avatarDirty ? 'btn btn-primary btn-md' : 'btn btn-outline btn-md'}
              style={{ flexShrink: 0, opacity: avatarDirty ? 1 : .55 }}
            >
              {avatarBusy
                ? <Loader2 size={16} className="spin" />
                : !avatarDirty && avatarSaved
                  ? <><CheckCircle size={15} /> {t('profile', 'saved')}</>
                  : t('profile', 'saveCharacter')}
            </button>
          </div>
        </div>

        {/* Edit card */}
        <div className="card fade-up d2">
          <div className="profile-card-head" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <p style={{ margin: 0, fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>{t('profile', 'personalInfo')}</p>
            {!editing && (
              <button onClick={() => setEditing(true)} className="btn btn-surface btn-sm">
                {t('profile', 'edit')}
              </button>
            )}
          </div>

          {saved && (
            <div className="ok-box" style={{ display: 'flex', alignItems: 'center', gap: '.6rem', marginBottom: '1.25rem' }}>
              <CheckCircle size={16} /> {t('profile', 'saved')}
            </div>
          )}
          {error && <div className="err-box" style={{ marginBottom: '1.25rem' }}>{error}</div>}

          {editing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '.9rem' }}>
              <div className="field">
                <label className="label">{t('profile', 'name')}</label>
                <div className="input-wrap">
                  <User size={14} style={{ color: 'var(--text-4)', flexShrink: 0 }} />
                  <input type="text" value={form.fullName} onChange={e => up('fullName', e.target.value)} className="input" />
                </div>
              </div>

              <div className="dash-split" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.75rem' }}>
                {isTeacher ? (
                  <>
                    <div className="field">
                      <label className="label">{t('profile', 'specialty')}</label>
                      <div className="input-wrap">
                        <select value={form.specialty} onChange={e => up('specialty', e.target.value)} className="input">
                          {SPECIALTIES.map(s => <option key={s} value={s}>{tData(s)}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="field">
                      <label className="label">{t('profile', 'experience')}</label>
                      <div className="input-wrap">
                        <input type="number" min="0" max="50" value={form.experience} onChange={e => up('experience', e.target.value)} className="input" />
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="field" style={{ gridColumn: '1/-1' }}>
                    <label className="label">{t('profile', 'level')}</label>
                    <div className="input-wrap">
                      <select value={form.level} onChange={e => up('level', e.target.value)} className="input">
                        {LEVELS.map(l => <option key={l} value={l}>{tData(l)}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                <div className="field">
                  <label className="label">{t('profile', 'wilaya')}</label>
                  <div className="input-wrap">
                    <MapPin size={14} style={{ color: 'var(--text-4)', flexShrink: 0 }} />
                    <select value={form.wilaya} onChange={e => up('wilaya', e.target.value)} className="input">
                      {WILAYAS.map(w => <option key={w}>{w}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              <div className="field">
                <label className="label">{t('profile', 'bio')}</label>
                <div className="input-wrap" style={{ alignItems: 'flex-start' }}>
                  <textarea value={form.bio} onChange={e => up('bio', e.target.value)} placeholder={isTeacher ? 'Décrivez votre expérience…' : 'Décrivez votre niveau…'} className="input" />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '.75rem', marginTop: '.2rem' }}>
                <button onClick={save} disabled={loading} className="btn btn-primary btn-md">
                  {loading ? <Loader2 size={16} className="spin" /> : t('profile', 'save')}
                </button>
                <button onClick={() => setEditing(false)} className="btn btn-outline btn-md">
                  {t('profile', 'cancel')}
                </button>
              </div>
            </div>
          ) : (
            // A record, not a card grid. Six identical bordered tiles are what
            // any component library hands you, and it read as exactly that.
            // The field name sits small in mono on the leading edge, the value
            // carries the weight on the trailing edge, and a dashed rule
            // separates the rows — two columns, so it fills the panel.
            <>
              <div className="record-grid">
                {[
                  { label: t('profile', 'name'),     val: form.fullName,          icon: User },
                  { label: t('profile', 'email'),    val: profile?.email ?? '\u2014',  icon: Mail },
                  isTeacher
                    ? { label: t('profile', 'specialty'), val: tData(form.specialty), icon: BookOpen }
                    : { label: t('profile', 'level'),     val: tData(form.level),     icon: GraduationCap },
                  { label: t('profile', 'wilaya'),   val: form.wilaya,            icon: MapPin },
                  { label: t('profile', 'memberSince'), val: joined,             icon: Calendar },
                  // Only once there is some. "0 yrs exp." reads as a verdict
                  // rather than as an unanswered question, same as the rating.
                  ...(isTeacher && Number(form.experience) > 0 ? [
                    { label: t('profile', 'experience'), val: `${form.experience} ${t('teachers','exp')}`, icon: Star },
                  ] : []),
                ].map(({ label, val, icon: Icon }, i) => (
                  <div key={i} className="record-row">
                    <span className="record-key">
                      <Icon size={11} style={{ flexShrink: 0 }} />
                      {label}
                    </span>
                    <span className="record-val" title={String(val)}>{val}</span>
                  </div>
                ))}

                {/* The bio belongs in the record with everything else, not
                    floating under it — and it is listed even when empty, so
                    it reads as a field nobody has filled in rather than as a
                    field that does not exist. It spans both columns and wraps:
                    the other values are one line and ellipsised, which would
                    truncate a paragraph to nothing useful. */}
                <div className="record-row record-row-wide">
                  <span className="record-key">
                    <FileText size={11} style={{ flexShrink: 0 }} />
                    {t('profile', 'bio')}
                  </span>
                  <span className="record-val">{form.bio.trim() || '\u2014'}</span>
                </div>
              </div>
            </>
          )}

          <div
            style={{
              marginTop: '1.4rem',
              paddingTop: '1.2rem',
              borderTop: '1px solid var(--border)',
            }}
          >
            <div
              style={{
                border: '1px solid rgba(239,68,68,.35)',
                background: 'rgba(239,68,68,.07)',
                borderRadius: 'var(--r-lg)',
                padding: '.9rem 1rem',
              }}
            >
              <p style={{ margin: '0 0 .35rem', fontWeight: 700, color: '#ef4444', fontSize: '.86rem' }}>
                <TriangleAlert size={14} style={{ verticalAlign: 'text-bottom', marginInlineEnd: '.3rem' }} />
                {t('profile', 'dangerZone')}
              </p>
              <p style={{ margin: '0 0 .75rem', fontSize: '.79rem', color: 'var(--text-2)' }}>
                {t('profile', 'deleteDesc')}
              </p>
              <button type="button" onClick={deleteAccount} className="btn btn-danger btn-sm">
                {t('profile', 'deleteAccount')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}


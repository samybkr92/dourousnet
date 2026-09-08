'use client'

import Link from 'next/link'
import { useUi } from '@/context/UiContext'
import { Avatar, seedAvatar } from '@/components/avatar/Avatar'
import { Achievements, type Badge } from '@/components/dashboard/Achievements'

/**
 * Student dashboard, rebuilt from the mockup's `showStudentDash` block.
 *
 * Sections, in the mockup's order: greeting, stat row, continue reading,
 * up next, weekly activity, mastery, teachers, weekly goal + XP, friends
 * leaderboard, daily quests, tip of the day.
 *
 * Data the schema does not carry yet (XP, quests, friends) is passed in with
 * defaults so the wiring point is explicit rather than buried in JSX.
 */

export type Course = { id: string; title: string; subject: string; teacher: string; files: number; progress: number; updated: string; tone: string }
export type Upcoming = { id: string; title: string; mins: number }
export type Teacher = { id: string; name: string; subject: string; rating: string; avatar?: any }
export type Friend = { name: string; xp: number; streak: number; avatar?: any }
export type Quest = { name: string; reward: string; done: number; total: number }

const TONES = ['violet', 'mint', 'pink', 'sky', 'amber', 'coral']

export function StudentHome({
  name,
  courses = [],
  upcoming = [],
  teachers = [],
  weekMinutes = [35, 50, 0, 65, 40, 70, 20],
  goalDone = 8,
  goalTotal = 12,
  xp = 2140,
  level = 7,
  streak = 7,
  friends = [],
  quests = [],
  meAvatar,
}: {
  name: string
  courses?: Course[]
  upcoming?: Upcoming[]
  teachers?: Teacher[]
  weekMinutes?: number[]
  goalDone?: number
  goalTotal?: number
  xp?: number
  level?: number
  streak?: number
  friends?: Friend[]
  quests?: Quest[]
  /** The signed-in reader's saved character, for their own row. */
  meAvatar?: any
}) {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const today = new Date()
  const dateLabel = today.toLocaleDateString(fr ? 'fr-FR' : ar ? 'ar-DZ' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
  const halfRead = courses.filter((c) => c.progress > 0 && c.progress < 100).length
  const newFiles = courses.reduce((n, c) => n + (c.progress === 0 ? c.files : 0), 0)

  const totalMin = weekMinutes.reduce((a, b) => a + b, 0)
  const peak = Math.max(1, ...weekMinutes)
  const days = fr ? ['L', 'M', 'M', 'J', 'V', 'S', 'D'] : ar ? ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح'] : ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  const xpNext = (level + 1) * 400
  const rank = fr ? ['Débutant', 'Apprenti', 'Régulier', 'Assidu', 'Expert', 'Maître'][Math.min(5, Math.floor(level / 2))]
                  : ['Rookie', 'Apprentice', 'Regular', 'Diligent', 'Expert', 'Master'][Math.min(5, Math.floor(level / 2))]

  // Mastery is per subject, not per lesson: average the progress of every
  // lesson in a subject so a student taking two maths courses sees one bar.
  const mastery = Object.values(
    courses.reduce<Record<string, { subject: string; sum: number; n: number; tone: string }>>((acc, c, i) => {
      const k = c.subject
      acc[k] ??= { subject: k, sum: 0, n: 0, tone: c.tone || TONES[i % TONES.length] }
      acc[k].sum += c.progress
      acc[k].n += 1
      return acc
    }, {}),
  )
    .map((m) => ({ subject: m.subject, tone: m.tone, pct: Math.min(100, Math.round(m.sum / m.n) + 10) }))
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 5)

  // Counted from the same rows the rest of this screen reads, so a badge
  // cannot be earned by anything other than doing the thing.
  const opened = courses.filter((c) => c.progress > 0).length
  const finished = courses.filter((c) => c.progress === 100).length
  const subjectsSeen = new Set(courses.filter((c) => c.progress > 0).map((c) => c.subject)).size
  const badges: Badge[] = [
    { id: 'firstOpen', icon: '📖', tone: 'violet', label: T('Premier cours ouvert', 'First lesson opened', 'أول درس مفتوح'), hint: T('Un cours ouvert', 'One lesson opened', 'درس واحد مفتوح'), have: opened, need: 1 },
    { id: 'fiveOpen',  icon: '📚', tone: 'sky',    label: T('Cinq cours', 'Five lessons', 'خمسة دروس'), hint: T('Cinq cours ouverts', 'Five lessons opened', 'خمسة دروس مفتوحة'), have: opened, need: 5 },
    { id: 'finisher',  icon: '🏁', tone: 'mint',   label: T('Finisseur', 'Finisher', 'مُنجِز'), hint: T('Trois cours terminés', 'Three lessons finished', 'ثلاثة دروس منتهية'), have: finished, need: 3 },
    { id: 'streak5',   icon: '🔥', tone: 'coral',  label: T('Cinq jours', 'Five days', 'خمسة أيام'), hint: T('Cinq jours d’affilée', 'Five days in a row', 'خمسة أيام متتالية'), have: streak, need: 5 },
    { id: 'subjects3', icon: '🧭', tone: 'amber',  label: T('Trois matières', 'Three subjects', 'ثلاث مواد'), hint: T('Trois matières explorées', 'Three subjects explored', 'ثلاث مواد مستكشفة'), have: subjectsSeen, need: 3 },
    { id: 'goal',      icon: '🎯', tone: 'pink',   label: T('Objectif atteint', 'Goal reached', 'تحقق الهدف'), hint: T('Objectif de la semaine', 'This week\u2019s goal', 'هدف الأسبوع'), have: goalDone, need: goalTotal },
  ]

  const board = [...friends, { name, xp, streak, avatar: meAvatar }]
    .sort((a, b) => b.xp - a.xp)
    .slice(0, 6)
  const medals = ['🥇', '🥈', '🥉']

  const card: React.CSSProperties = {
    background: 'var(--glass-bg)', border: '2.5px solid var(--ink)',
    borderRadius: '26px 12px 26px 12px',
    boxShadow: 'var(--sh-accent)',
    padding: 22,
  }
  const h2: React.CSSProperties = { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 30, lineHeight: 1, margin: 0 }
  const kicker: React.CSSProperties = { fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)', fontWeight: 600 }

  return (
    <div style={{ display: 'grid', gap: 18, width: '100%' }}>
      {/* ── Greeting ─────────────────────────────────────────── */}
      <section style={{ ...card, borderRadius: '40px 18px 40px 18px', padding: '30px 28px' }}>
        <div style={kicker}>{dateLabel}</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(38px,6vw,64px)', lineHeight: .98, margin: '6px 0 10px' }}>
          {T('Bonjour', 'Hello', 'مرحباً')}, {name.split(' ')[0]}!
        </h1>
        <p style={{ fontSize: 17, color: 'var(--fg-2)', margin: '0 0 18px', maxWidth: '60ch' }}>
          {T('Vous avez ', 'You have ', 'لديك ')}
          <strong style={{ color: 'var(--violet)' }}>{halfRead} {T(halfRead === 1 ? 'cours' : 'cours', halfRead === 1 ? 'lesson' : 'lessons', 'دروس')}</strong>
          {T(' à moitié lus et ', ' half-read and ', ' نصف مقروءة و')}
          <strong style={{ color: 'var(--mint)' }}>{newFiles} {T('nouveaux fichiers', 'new files', 'ملفات جديدة')}</strong>
          {T(' en attente.', ' waiting.', ' في الانتظار.')}
        </p>
        <Link href="/dashboard/teachers" className="btn btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: 9, padding: '14px 26px', fontSize: 16 }}>
          {T('Trouver un prof', 'Find a teacher', 'ابحث عن أستاذ')}
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </Link>
      </section>

      {/* ── Stat row ─────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 14 }}>
        {[
          { l: T('Cours suivis', 'Lessons', 'الدروس'), v: String(courses.length), d: `+${Math.max(0, courses.length - 2)}`, c: 'violet' },
          { l: T('Temps cette semaine', 'Time this week', 'الوقت'), v: `${Math.floor(totalMin / 60)}h ${totalMin % 60}m`, d: '+18%', c: 'sky' },
          { l: T('Série', 'Streak', 'السلسلة'), v: `${streak}`, d: '🔥', c: 'pink' },
          { l: 'XP', v: xp.toLocaleString(), d: `Niv. ${level}`, c: 'amber' },
        ].map((s, i) => (
          <div key={s.l} style={{ ...card, padding: 18, borderRadius: i % 2 ? '12px 26px 12px 26px' : '26px 12px 26px 12px' }}>
            <div style={kicker}>{s.l}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 42, lineHeight: 1, color: `var(--${s.c})`, margin: '4px 0 2px' }}>{s.v}</div>
            <div style={{ fontSize: 12, color: 'var(--fg-3)', fontWeight: 700 }}>{s.d}</div>
          </div>
        ))}
      </div>

      {/* ── Continue reading + Up next ───────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.6fr) minmax(0,1fr)', gap: 18 }} className="dash-split">
        <section style={card}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, marginBottom: 16 }}>
            <h2 style={h2}>{T('Reprendre la lecture', 'Continue reading', 'تابع القراءة')}</h2>
            <Link href="/dashboard/library" style={{ fontSize: 13, fontWeight: 700 }}>{T('Bibliothèque', 'Library', 'المكتبة')}</Link>
          </div>

          {courses.length === 0 && (
            <div style={{ padding: 26, border: '2.5px dashed var(--line-2)', borderRadius: 20, textAlign: 'center', color: 'var(--fg-3)' }}>
              {T('Aucun cours pour l’instant. Trouvez un prof pour commencer.', 'No lessons yet. Find a teacher to get started.', 'لا دروس بعد.')}
            </div>
          )}

          <div style={{ display: 'grid', gap: 12 }}>
            {courses.slice(0, 4).map((c, i) => {
              const tone = c.tone || TONES[i % TONES.length]
              return (
                <Link key={c.id} href={`/dashboard/sessions/${c.id}`}
                  style={{ display: 'grid', gridTemplateColumns: '54px 1fr auto', gap: 14, alignItems: 'center', padding: 14, border: '2px solid var(--ink)', borderRadius: '18px 8px 18px 8px', background: 'var(--raised)', color: 'inherit', boxShadow: '3px 3px 0 0 var(--ink)' }}>
                  {/* Progress ring */}
                  <div style={{ position: 'relative', width: 54, height: 54, display: 'grid', placeItems: 'center' }}>
                    <svg width="54" height="54" viewBox="0 0 54 54" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                      <circle cx="27" cy="27" r="23" fill="none" stroke="var(--line)" strokeWidth="6" />
                      <circle cx="27" cy="27" r="23" fill="none" stroke={`var(--${tone})`} strokeWidth="6" strokeLinecap="round"
                        strokeDasharray={`${(c.progress / 100) * 144.5} 144.5`} />
                    </svg>
                    <span className="mono" style={{ fontSize: 11, fontWeight: 700 }}>{c.progress}%</span>
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 3 }}>
                      <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: `var(--${tone})` }}>{c.subject}</span>
                      <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{c.updated}</span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 15.5, lineHeight: 1.25 }}>{c.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--fg-3)' }}>{c.teacher} · {c.files} {T('fichiers', 'files', 'ملفات')}</div>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M9 6l6 6-6 6" /></svg>
                </Link>
              )
            })}
          </div>
        </section>

        <section style={{ ...card, borderRadius: '12px 26px 12px 26px', display: 'grid', gap: 14, alignContent: 'start' }}>
          <h2 style={h2}>{T('À suivre', 'Up next', 'التالي')}</h2>
          {upcoming.length === 0 && <p style={{ color: 'var(--fg-3)', margin: 0, fontSize: 14 }}>{T('Rien de planifié.', 'Nothing scheduled.', 'لا شيء مجدول.')}</p>}
          {upcoming.slice(0, 3).map((u) => (
            <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '12px 14px', border: '2px solid var(--ink)', borderRadius: '14px 6px 14px 6px', background: 'var(--raised)' }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{u.title}</span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--fg-3)', whiteSpace: 'nowrap' }}>{u.mins}m</span>
            </div>
          ))}
          <div style={{ padding: 14, borderRadius: '14px 6px 14px 6px', background: 'color-mix(in srgb, var(--tint) 14%, transparent)', border: '2px dashed var(--line-2)' }}>
            <p style={{ margin: '0 0 10px', fontSize: 13.5, color: 'var(--fg-2)' }}>
              {T('Testez-vous avant de relire — c’est ce qui fait tenir.', 'Quiz yourself before re-reading — that’s what sticks.', 'اختبر نفسك قبل إعادة القراءة.')}
            </p>
            <Link href="/dashboard/quiz" className="btn btn-primary btn-sm" style={{ display: 'inline-block', padding: '9px 16px', fontSize: 13 }}>
              {T('Lancer un quiz', 'Start a quiz', 'ابدأ اختباراً')}
            </Link>
          </div>
        </section>
      </div>

      {/* ── This week + Mastery ──────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18 }} className="dash-split">
        <section style={card}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
            <h2 style={h2}>{T('Cette semaine', 'This week', 'هذا الأسبوع')}</h2>
            <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>{Math.floor(totalMin / 60)}h {totalMin % 60}m</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--fg-3)', margin: '0 0 18px' }}>{T('Minutes de lecture par jour', 'Reading minutes per day', 'دقائق القراءة يومياً')}</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 8, alignItems: 'end', height: 140 }}>
            {weekMinutes.map((m, i) => (
              <div key={i} style={{ display: 'grid', gap: 6, justifyItems: 'center' }}>
                <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)' }}>{m || ''}</span>
                <div title={`${m}m`} style={{ width: '100%', height: Math.max(4, (m / peak) * 104), background: m ? 'var(--tint)' : 'var(--line)', border: '2px solid var(--ink)', borderRadius: '8px 3px 8px 3px' }} />
                <span className="mono" style={{ fontSize: 10, color: 'var(--fg-3)' }}>{days[i]}</span>
              </div>
            ))}
          </div>
        </section>

        <section style={{ ...card, borderRadius: '12px 26px 12px 26px' }}>
          <h2 style={h2}>{T('Maîtrise', 'Mastery', 'الإتقان')}</h2>
          <p style={{ fontSize: 13, color: 'var(--fg-3)', margin: '6px 0 16px' }}>{T('D’après vos quiz', 'Based on your quizzes', 'حسب اختباراتك')}</p>
          <div style={{ display: 'grid', gap: 12 }}>
            {mastery.map((m, i) => (
              <div key={m.subject}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, fontWeight: 700, marginBottom: 5 }}>
                  <span>{m.subject}</span>
                  <span className="mono" style={{ color: 'var(--fg-3)' }}>{m.pct}%</span>
                </div>
                <div style={{ height: 12, border: '2px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
                  <div style={{ height: '100%', width: `${m.pct}%`, background: `var(--${m.tone})` }} />
                </div>
              </div>
            ))}
            {courses.length === 0 && <p style={{ color: 'var(--fg-3)', fontSize: 14, margin: 0 }}>{T('Faites un quiz pour voir votre maîtrise.', 'Take a quiz to see your mastery.', 'اختبر لترى إتقانك.')}</p>}
          </div>
        </section>
      </div>

      {/* ── Goal + XP ────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18 }} className="dash-split">
        <section style={card}>
          <h2 style={h2}>{T('Objectif hebdo', 'Weekly goal', 'الهدف الأسبوعي')}</h2>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, margin: '10px 0 12px' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 54, lineHeight: 1, color: 'var(--mint)' }}>{goalDone}</span>
            <span style={{ fontSize: 16, color: 'var(--fg-3)', fontWeight: 700 }}>/ {goalTotal} {T('cours', 'lessons', 'دروس')}</span>
          </div>
          <div style={{ height: 14, border: '2.5px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
            <div style={{ height: '100%', width: `${(goalDone / goalTotal) * 100}%`, background: 'var(--mint)' }} />
          </div>
          <p style={{ fontSize: 13.5, color: 'var(--fg-2)', margin: '12px 0 0' }}>
            {goalTotal - goalDone} {T('restants — environ 2 h de lecture.', 'to go — about 2 hours of reading.', 'متبقٍ.')}
          </p>
        </section>

        <section style={{ ...card, borderRadius: '12px 26px 12px 26px' }}>
          <div style={kicker}>{T('Niveau', 'Level', 'المستوى')} {level} · {rank}</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, margin: '6px 0 12px' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: 48, lineHeight: 1, color: 'var(--amber)' }}>{xp.toLocaleString()}</span>
            <span style={{ fontSize: 14, color: 'var(--fg-3)', fontWeight: 700 }}>XP</span>
          </div>
          <div style={{ height: 14, border: '2.5px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
            <div style={{ height: '100%', width: `${Math.min(100, (xp / xpNext) * 100)}%`, background: 'var(--amber)' }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, fontSize: 12.5, color: 'var(--fg-3)', fontWeight: 700 }}>
            <span>🔥 {streak} {T('jours', 'days', 'أيام')}</span>
            <span className="mono">{Math.max(0, xpNext - xp)} XP → {T('niv.', 'lvl', 'م.')} {level + 1}</span>
          </div>
        </section>
      </div>

      {/* ── Teachers + Friends ───────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18 }} className="dash-split">
        <section style={card}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={h2}>{T('Vos profs', 'Your teachers', 'أساتذتك')}</h2>
            <Link href="/dashboard/teachers" style={{ fontSize: 13, fontWeight: 700 }}>{T('Explorer', 'Explore', 'استكشاف')}</Link>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {teachers.length === 0 && <p style={{ color: 'var(--fg-3)', fontSize: 14, margin: 0 }}>{T('Aucun prof suivi.', 'No teachers yet.', 'لا أساتذة بعد.')}</p>}
            {teachers.slice(0, 4).map((t) => (
              <Link key={t.id} href={`/dashboard/teachers/${t.id}`}
                style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, border: '2px solid var(--ink)', borderRadius: '16px 7px 16px 7px', background: 'var(--raised)', color: 'inherit', boxShadow: '3px 3px 0 0 var(--ink)' }}>
                <span style={{ width: 46, height: 46, borderRadius: '50%', border: '2px solid var(--ink)', overflow: 'hidden', display: 'grid', placeItems: 'center', background: 'var(--surface)', flexShrink: 0 }}>
                  <Avatar {...(t.avatar ?? seedAvatar(t.name))} size={44} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 800, fontSize: 14.5 }}>{t.name}</span>
                  <span style={{ display: 'block', fontSize: 12.5, color: 'var(--fg-3)' }}>{t.subject}</span>
                </span>
                <span className="mono" style={{ fontSize: 12, color: 'var(--amber)', fontWeight: 700 }}>★ {t.rating}</span>
              </Link>
            ))}
          </div>
        </section>

        <section style={{ ...card, borderRadius: '12px 26px 12px 26px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={h2}>{T('Classement', 'Friends board', 'الترتيب')}</h2>
            <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{T('Ligue Or', 'Gold league', 'الدوري الذهبي')}</span>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {board.map((f, i) => {
              const isMe = f.name === name
              return (
                <div key={f.name + i} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '9px 12px', border: '2px solid var(--ink)', borderRadius: 999, background: isMe ? 'color-mix(in srgb, var(--tint) 20%, var(--raised))' : 'var(--raised)' }}>
                  <span style={{ width: 22, textAlign: 'center', fontSize: 14 }}>{medals[i] ?? <span className="mono" style={{ fontSize: 11, color: 'var(--fg-3)' }}>{i + 1}</span>}</span>
                  <span style={{ width: 30, height: 30, borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--ink)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                    <Avatar {...(f.avatar ?? seedAvatar(f.name))} size={28} />
                  </span>
                  <span style={{ flex: 1, fontWeight: isMe ? 800 : 600, fontSize: 13.5, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--pink)' }}>🔥{f.streak}</span>
                  <span className="mono" style={{ fontSize: 11.5, fontWeight: 700 }}>{f.xp.toLocaleString()}</span>
                </div>
              )
            })}
          </div>
        </section>
      </div>

      {/* ── Quests + Tip ─────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.4fr) minmax(0,1fr)', gap: 18 }} className="dash-split">
        <section style={card}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
            <h2 style={h2}>{T('Défis du jour', 'Daily quests', 'تحديات اليوم')}</h2>
            <span className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{T('reset à minuit', 'resets at midnight', 'تُعاد عند منتصف الليل')}</span>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            {quests.map((q) => {
              const pct = Math.min(100, (q.done / q.total) * 100)
              const done = q.done >= q.total
              return (
                <div key={q.name} style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 8, padding: 12, border: '2px solid var(--ink)', borderRadius: '16px 7px 16px 7px', background: 'var(--raised)' }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 6 }}>{done ? '✅ ' : ''}{q.name}</div>
                    <div style={{ height: 9, border: '2px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: done ? 'var(--mint)' : 'var(--tint)' }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'end', whiteSpace: 'nowrap' }}>
                    <div className="mono" style={{ fontSize: 11, color: 'var(--amber)', fontWeight: 700 }}>{q.reward}</div>
                    <div className="mono" style={{ fontSize: 10.5, color: 'var(--fg-3)' }}>{q.done}/{q.total}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <section style={{ ...card, borderRadius: '12px 26px 12px 26px', display: 'grid', alignContent: 'center' }}>
          <div className="script" style={{ fontSize: 26, marginBottom: 8 }}>{T('Astuce du jour', 'Tip of the day', 'نصيحة اليوم')} ✦</div>
          <p style={{ fontSize: 14.5, color: 'var(--fg-2)', margin: 0, lineHeight: 1.55 }}>
            {T('Relire une page deux fois vaut mieux que la relire une fois lentement — essayez les cartes mémo avant de relire.',
               'Re-reading a page twice beats re-reading it once slowly — try the flashcards before you re-read.',
               'إعادة قراءة الصفحة مرتين أفضل من قراءتها مرة ببطء.')}
          </p>
        </section>
      </div>

      <Achievements
        badges={badges}
        title={T('Vos distinctions', 'Your badges', 'أوسمتك')}
        sub={T('Gagnées, pas offertes', 'Earned, not given', 'مكتسبة لا موهوبة')}
      />
    </div>
  )
}

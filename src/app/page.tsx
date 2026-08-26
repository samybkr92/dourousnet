'use client'

import Link from 'next/link'
import { useUi } from '@/context/UiContext'
import { Avatar, seedAvatar } from '@/components/avatar/Avatar'
import './marketing.css'

/* Copy, per language. The mockup ships FR/EN; Arabic follows the app's existing trio. */
const COPY = {
  fr: {
    how: 'Comment ça marche', subjects: 'Matières', teachers: 'Enseignants',
    login: 'Se connecter', start: 'Commencer',
    h1a: 'Chaque cours de votre prof,', h1b: 'au même endroit.',
    lede: "Les enseignants publient leurs cours. Les élèves lisent, se testent et suivent ce qui reste vraiment — fini l'archéologie de groupe WhatsApp.",
    ctaA: 'Commencer à apprendre', ctaB: "J'enseigne",
    noCard: 'sans carte, 30 secondes ✦',
    reelKicker: 'La version en 20 secondes', reelTitle: 'Regardez faire.',
    s1: '01 · Le prof publie', s1t: 'Un dépôt, terminé.',
    s1f: 'Limites & Continuité — cours complet', s1g: "Fiche d'exercices + corrigés",
    s2: '02 · L’élève lit', s2t: 'Droit au cours.',
    s2a: 'lire en ligne', s2b: 'télécharger le pack',
    s3: '03 · Ça reste', s3t: 'Quiz, série, on recommence.',
    q: 'Qu’est-ce qu’une discontinuité éliminable ?', a: 'La limite existe mais f(a) diffère.',
    streak: 'jours de série',
    howKicker: 'Comment ça marche', howTitle: 'Trois étapes, zéro friction.',
    howLede: 'Tout se passe en asynchrone — les profs publient quand ils peuvent, les élèves lisent quand ils peuvent.',
    steps: [
      { n: '01', color: 'var(--violet)', title: 'Votre prof publie un cours', body: "Titre, matière, et tous les fichiers qui vont avec — notes de cours, exercices, corrigés. Un dépôt, terminé." },
      { n: '02', color: 'var(--sky)', title: 'Vous le trouvez et vous lisez', body: 'Cherchez par matière ou wilaya, vérifiez la note, ouvrez le cours. Lisez dans le navigateur ou téléchargez le pack.' },
      { n: '03', color: 'var(--mint)', title: 'La progression est enregistrée des deux côtés', body: 'Séries, quiz et planning de révision vous font avancer. Votre prof voit quels cours sont réellement suivis.' },
    ],
    feats: [
      { c: 'mint', t: 'Des cours, pas du chaos', b: 'Organisé par leçon, chaque fichier joint et cherchable.' },
      { c: 'sky', t: 'Cartes mémo intégrées', b: 'Chaque cours devient un quiz rapide pour vérifier ce qui reste.' },
      { c: 'pink', t: 'Une progression visible', b: 'Séries, plannings et classements font de la lecture une habitude.' },
      { c: 'amber', t: 'Des profs vérifiables', b: 'Notes, wilaya et années d’expérience sur chaque profil.' },
    ],
    finalTitle: 'Prêt quand vous l’êtes ?',
    finalLede: 'Compte gratuit. Les cours de votre prof sont sûrement déjà là.',
    finalBtn: 'Créer un compte gratuit',
    alreadyHere: 'Déjà sur Dourous-Net',
    newFrom: 'Nouveau de', keepGoing: 'continuez ✦', streakNote: 'jours de série !',
  },
  en: {
    how: 'How it works', subjects: 'Subjects', teachers: 'Teachers',
    login: 'Log in', start: 'Get started',
    h1a: 'Every lesson your teacher gives,', h1b: 'kept in one place.',
    lede: 'Teachers post their lessons. Students read, quiz themselves and track what actually stuck — no group-chat archaeology.',
    ctaA: 'Start learning', ctaB: 'I teach',
    noCard: 'no card, 30 seconds ✦',
    reelKicker: 'The 20-second version', reelTitle: 'Watch it happen.',
    s1: '01 · Teacher posts', s1t: 'One upload, done.',
    s1f: 'Limits & Continuity — full lesson', s1g: 'Exercise sheet + corrections',
    s2: '02 · Student reads', s2t: 'Straight to the lesson.',
    s2a: 'read online', s2b: 'download pack',
    s3: '03 · It sticks', s3t: 'Quiz, streak, repeat.',
    q: 'What is a removable discontinuity?', a: 'A limit exists but f(a) differs.',
    streak: 'day streak',
    howKicker: 'How it works', howTitle: 'Three steps, no friction.',
    howLede: 'Everything happens asynchronously — teachers post when they can, students read when they can.',
    steps: [
      { n: '01', color: 'var(--violet)', title: 'Your teacher publishes a lesson', body: 'Title, subject, and every file that goes with it — course notes, exercise sheets, corrections. One upload, done.' },
      { n: '02', color: 'var(--sky)', title: 'You find them and read', body: 'Search by subject or wilaya, check the rating, open the lesson. Read in the browser or download the whole pack.' },
      { n: '03', color: 'var(--mint)', title: 'Progress is recorded for both sides', body: 'Streaks, quizzes and a study planner keep you going. Your teacher sees which lessons people actually get through.' },
    ],
    feats: [
      { c: 'mint', t: 'Lessons, not chaos', b: 'Structured by lesson, every file attached and searchable.' },
      { c: 'sky', t: 'Flashcards built in', b: 'Every lesson turns into a quick quiz deck to check what stuck.' },
      { c: 'pink', t: 'Progress you can see', b: 'Streaks, planners and leaderboards keep reading a habit.' },
      { c: 'amber', t: 'Teachers you can vet', b: 'Ratings, wilaya and years of experience on every profile.' },
    ],
    finalTitle: 'Ready when you are?',
    finalLede: "Free account. Your teacher's lessons are probably already here.",
    finalBtn: 'Create free account',
    alreadyHere: 'Already on Dourous-Net',
    newFrom: 'New from', keepGoing: 'keep it going ✦', streakNote: 'day streak!',
  },
  ar: {
    how: 'كيف يعمل', subjects: 'المواد', teachers: 'الأساتذة',
    login: 'تسجيل الدخول', start: 'ابدأ',
    h1a: 'كل درس يقدّمه أستاذك،', h1b: 'في مكان واحد.',
    lede: 'ينشر الأساتذة دروسهم. يقرأ الطلاب ويختبرون أنفسهم ويتابعون ما ترسّخ فعلاً.',
    ctaA: 'ابدأ التعلّم', ctaB: 'أنا أدرّس',
    noCard: 'بدون بطاقة، 30 ثانية ✦',
    reelKicker: 'النسخة في 20 ثانية', reelTitle: 'شاهد بنفسك.',
    s1: '01 · الأستاذ ينشر', s1t: 'رفع واحد، انتهى.',
    s1f: 'النهايات والاتصال — الدرس كاملاً', s1g: 'ورقة تمارين + التصحيح',
    s2: '02 · الطالب يقرأ', s2t: 'مباشرة إلى الدرس.',
    s2a: 'قراءة على الإنترنت', s2b: 'تحميل الحزمة',
    s3: '03 · يترسّخ', s3t: 'اختبار، سلسلة، تكرار.',
    q: 'ما هو الانقطاع القابل للإزالة؟', a: 'النهاية موجودة لكن f(a) مختلفة.',
    streak: 'يوم متتالٍ',
    howKicker: 'كيف يعمل', howTitle: 'ثلاث خطوات، بلا عوائق.',
    howLede: 'كل شيء غير متزامن — الأساتذة ينشرون حين يستطيعون، والطلاب يقرأون حين يستطيعون.',
    steps: [
      { n: '01', color: 'var(--violet)', title: 'أستاذك ينشر درساً', body: 'العنوان والمادة وكل الملفات المرفقة — الدروس، التمارين، التصحيحات.' },
      { n: '02', color: 'var(--sky)', title: 'تجده وتقرأه', body: 'ابحث بالمادة أو الولاية، تحقّق من التقييم، وافتح الدرس.' },
      { n: '03', color: 'var(--mint)', title: 'التقدّم مسجَّل للطرفين', body: 'السلاسل والاختبارات ومخطط المراجعة تبقيك متقدّماً.' },
    ],
    feats: [
      { c: 'mint', t: 'دروس، لا فوضى', b: 'منظّمة حسب الدرس، وكل ملف مرفق وقابل للبحث.' },
      { c: 'sky', t: 'بطاقات مراجعة مدمجة', b: 'كل درس يتحوّل إلى اختبار سريع.' },
      { c: 'pink', t: 'تقدّم تراه', b: 'السلاسل والمخططات والترتيب تجعل القراءة عادة.' },
      { c: 'amber', t: 'أساتذة يمكن التحقّق منهم', b: 'التقييم والولاية وسنوات الخبرة في كل ملف.' },
    ],
    finalTitle: 'جاهز متى شئت؟',
    finalLede: 'حساب مجاني. دروس أستاذك على الأرجح هنا already.',
    finalBtn: 'أنشئ حساباً مجانياً',
    alreadyHere: 'موجودون على دروس نت',
    newFrom: 'جديد من', keepGoing: 'واصل ✦', streakNote: 'يوم متتالٍ!',
  },
} as const

/* Hero deck geometry from the mockup's heroDeck map.
 * Note: the mockup renders these flat, so its asymmetric card padding relied on
 * DOM paint order. Once depth is real, a nearer card occludes either edge, so the
 * card padding below is symmetric to keep text clear of the overlap. */
const DECK_GEOM = [
  { tilt: '-7deg', lift: '14px', depth: '-60px', yaw: '16deg', delay: '0s' },
  { tilt: '-2.5deg', lift: '0px', depth: '10px', yaw: '5deg', delay: '.08s' },
  { tilt: '2.5deg', lift: '6px', depth: '-10px', yaw: '-5deg', delay: '.16s' },
  { tilt: '7deg', lift: '20px', depth: '-70px', yaw: '-16deg', delay: '.24s' },
]

const DECK = {
  fr: [
    { tag: 'Bibliothèque', title: 'Tous vos cours au même endroit', sub: 'Rangés par matière et par enseignant', pct: '100%', color: 'var(--violet)', chipA: 'lecture en ligne', chipB: 'hors ligne' },
    { tag: 'Révision', title: 'Cartes mémo générées', sub: 'Vérifiez ce que vous retenez', pct: '80%', color: 'var(--mint)', chipA: 'quiz rapide', chipB: 'par matière' },
    { tag: 'Progression', title: 'Séries et objectifs', sub: 'Votre rythme, visible', pct: '67%', color: 'var(--pink)', chipA: 'série 7 j', chipB: 'classement' },
    { tag: 'Planning', title: 'Votre semaine de révision', sub: 'Séances et rappels', pct: '45%', color: 'var(--sky)', chipA: 'hebdo', chipB: 'rappels' },
  ],
  en: [
    { tag: 'Library', title: 'All your courses in one place', sub: 'Sorted by subject and teacher', pct: '100%', color: 'var(--violet)', chipA: 'read online', chipB: 'offline' },
    { tag: 'Practice', title: 'Built-in flashcard decks', sub: 'Check what actually stuck', pct: '80%', color: 'var(--mint)', chipA: 'quick quiz', chipB: 'per subject' },
    { tag: 'Progress', title: 'Streaks, goals & heatmaps', sub: 'Your pace, made visible', pct: '67%', color: 'var(--pink)', chipA: '7-day streak', chipB: 'leaderboard' },
    { tag: 'Planner', title: 'Plan your study week', sub: 'Sessions and reminders', pct: '45%', color: 'var(--sky)', chipA: 'weekly', chipB: 'reminders' },
  ],
  ar: [
    { tag: 'المكتبة', title: 'كل دروسك في مكان واحد', sub: 'مرتّبة حسب المادة والأستاذ', pct: '100%', color: 'var(--violet)', chipA: 'قراءة', chipB: 'دون اتصال' },
    { tag: 'المراجعة', title: 'بطاقات مراجعة جاهزة', sub: 'تحقّق ممّا ترسّخ', pct: '80%', color: 'var(--mint)', chipA: 'اختبار سريع', chipB: 'حسب المادة' },
    { tag: 'التقدّم', title: 'سلاسل وأهداف', sub: 'إيقاعك، مرئي', pct: '67%', color: 'var(--pink)', chipA: 'سلسلة 7 أيام', chipB: 'الترتيب' },
    { tag: 'المخطط', title: 'خطّط أسبوع مراجعتك', sub: 'حصص وتذكيرات', pct: '45%', color: 'var(--sky)', chipA: 'أسبوعي', chipB: 'تذكيرات' },
  ],
} as const

const SUBJECT_COLORS: Record<string, string> = {
  Mathematics: 'violet', 'Physics-Chemistry': 'sky', 'Computer Science': 'mint',
  French: 'pink', 'Natural Sciences': 'amber', English: 'coral',
}
const TICKER = ['Mathematics', 'Physics-Chemistry', 'Computer Science', 'French', 'English', 'Natural Sciences', 'History-Geography', 'Philosophy']

/* Real teacher names drive the seeded characters, so faces stay stable per name. */
const FACES = ['Amine Belkacem', 'Nadia Haddad', 'Sofiane Mezali', 'Lina Cherif', 'Karim Boudiaf', 'Rania Ould']

function Logo({ size = 30 }: { size?: number }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', flexShrink: 0 }}>
      <span style={{ position: 'absolute', left: -5, right: -5, bottom: 1, height: size / 4.3, background: 'var(--amber)', transform: 'rotate(-1.6deg)', borderRadius: 2, zIndex: 0 }} />
      <span className="script" style={{ position: 'relative', fontSize: size, lineHeight: 1.05, letterSpacing: '-.005em', whiteSpace: 'nowrap', zIndex: 1, color: 'var(--fg)' }}>
        dourous<span style={{ color: 'var(--pink)' }}>.</span>net
      </span>
    </span>
  )
}

export default function HomePage() {
  const { lang, isRTL, theme, setTheme, tint, setTint, TINTS } = useUi()
  const L = COPY[lang as keyof typeof COPY] ?? COPY.fr
  const deck = DECK[lang as keyof typeof DECK] ?? DECK.fr

  const glass = { border: '1px solid var(--glass-border)', background: 'var(--glass-bg)' }
  const themeBtn = (active: boolean) => ({
    width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
    border: 'none', borderRadius: 9, cursor: 'pointer',
    color: active ? 'var(--ink)' : 'var(--fg-2)',
    background: active ? 'var(--fg)' : 'transparent',
  })

  return (
    <div className="dn" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* ── Header ─────────────────────────────────────────── */}
      <header style={{ position: 'sticky', top: 0, zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'nowrap', gap: 18, padding: '12px 22px', background: 'var(--glass-bg-2)', backdropFilter: 'blur(18px) saturate(160%)', borderBottom: '3px solid var(--ink)' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Logo /></Link>

        <nav className="nav-links" style={{ display: 'flex', alignItems: 'center', gap: 20, whiteSpace: 'nowrap' }}>
          <a href="#how" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--fg-2)' }}>{L.how}</a>
          <a href="#subjects" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--fg-2)' }}>{L.subjects}</a>
          <a href="#teachers" style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--fg-2)' }}>{L.teachers}</a>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Tint picker — recolours every card's hard shadow. */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 6px', borderRadius: 12, ...glass }}>
            {TINTS.map((t2) => (
              <button
                key={t2.c}
                onClick={() => setTint(t2.c)}
                title={t2.name}
                aria-label={t2.name}
                aria-pressed={tint === t2.c}
                style={{ width: 14, height: 14, padding: 0, borderRadius: '5px 2px 5px 2px', background: t2.c, border: '1.5px solid var(--ink)', boxShadow: tint === t2.c ? '0 0 0 3px var(--fg)' : 'none', cursor: 'pointer' }}
              />
            ))}
          </div>

          {/* Three themes, exactly as the mockup specifies. */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 3, padding: 3, borderRadius: 12, ...glass }}>
            <button onClick={() => setTheme('dark')} title="Dark" aria-label="Dark" aria-pressed={theme === 'dark'} style={themeBtn(theme === 'dark')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" /></svg>
            </button>
            <button onClick={() => setTheme('grey')} title="Grey" aria-label="Grey" aria-pressed={theme === 'grey'} style={themeBtn(theme === 'grey')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" /></svg>
            </button>
            <button onClick={() => setTheme('light')} title="Light" aria-label="Light" aria-pressed={theme === 'light'} style={themeBtn(theme === 'light')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></svg>
            </button>
          </div>

          <Link href="/auth/login" className="btn" style={{ padding: '8px 15px', fontSize: 13.5, borderRadius: 12, background: 'var(--glass-bg)', color: 'var(--fg)', boxShadow: '3px 3px 0 0 var(--ink)' }}>{L.login}</Link>
          <Link href="/auth/register" className="btn" style={{ padding: '8px 16px', fontSize: 13.5, borderRadius: 12, background: 'var(--tint)', color: '#fff', boxShadow: '3px 3px 0 0 var(--ink)' }}>{L.start}</Link>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────── */}
      <section style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', maxWidth: 1180, margin: '0 auto', padding: '64px 32px 40px', textAlign: 'center', animation: 'dnRise .6s cubic-bezier(.16,1,.3,1) both' }}>
          <h1 className="script" style={{ fontSize: 'clamp(52px,9.4vw,146px)', lineHeight: .9, margin: '0 auto 26px', maxWidth: '20ch', textWrap: 'balance' }}>
            {L.h1a}{' '}
            <span style={{ display: 'inline-block', position: 'relative', whiteSpace: 'nowrap', fontSize: '.68em', transform: 'rotate(-1.6deg)' }}>
              <span style={{ position: 'absolute', left: '-.16em', right: '-.16em', bottom: '.16em', height: '.52em', background: 'color-mix(in srgb, var(--tint) 46%, transparent)', borderRadius: '.1em', transform: 'skewX(-9deg)' }} />
              <span style={{ position: 'relative' }}>{L.h1b}</span>
            </span>
          </h1>

          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'var(--fg-2)', maxWidth: 560, margin: '0 auto 28px' }}>{L.lede}</p>

          <div style={{ display: 'flex', gap: 26, justifyContent: 'center', marginBottom: 10, flexWrap: 'wrap' }}>
            <Link href="/auth/register" className="btn" style={{ display: 'inline-flex', alignItems: 'center', gap: 11, padding: '20px 40px', fontSize: 20, background: 'var(--tint)', color: '#fff', borderRadius: '16px 8px 16px 8px' }}>
              {L.ctaA}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" style={{ transform: isRTL ? 'scaleX(-1)' : undefined }}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </Link>
            <Link href="/auth/register?role=teacher" className="btn" style={{ padding: '20px 40px', fontSize: 20, background: 'transparent', color: 'var(--fg)', borderRadius: '16px 8px 16px 8px' }}>{L.ctaB}</Link>
          </div>

          <div className="script" style={{ fontSize: 20, color: 'var(--fg-3)', marginBottom: 44 }}>{L.noCard}</div>

          {/* 3D card deck. Geometry per card is driven by CSS custom properties. */}
          <div className="deck" style={{ position: 'relative', display: 'flex', flexWrap: 'nowrap', justifyContent: 'center', alignItems: 'stretch', minHeight: 300, padding: '44px 104px 0' }}>
            {deck.map((d, i) => {
              const g = DECK_GEOM[i]
              return (
                <div
                  key={d.tag}
                  className="deck-card"
                  style={{
                    ['--tilt' as string]: g.tilt, ['--lift' as string]: g.lift,
                    ['--depth' as string]: g.depth, ['--yaw' as string]: g.yaw,
                    ['--delay' as string]: g.delay,
                    width: 'clamp(196px,23vw,262px)', minWidth: 0, flexShrink: 1, margin: '0 -8px',
                    display: 'flex', flexDirection: 'column', padding: '20px 38px',
                    textAlign: isRTL ? 'right' : 'left',
                    border: '2.5px solid var(--ink)', borderTop: `5px solid ${d.color}`,
                    borderRadius: '6px 6px 20px 20px', background: 'var(--glass-bg)',
                    boxShadow: '5px 5px 0 0 var(--ink)', cursor: 'pointer',
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '.06em', textTransform: 'uppercase', color: d.color, marginBottom: 12 }}>{d.tag}</span>
                  <div style={{ fontSize: 16, fontWeight: 800, lineHeight: 1.3, minHeight: 42, marginBottom: 6 }}>{d.title}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--fg-3)', minHeight: 34, marginBottom: 16 }}>{d.sub}</div>
                  <div style={{ height: 5, borderRadius: 3, background: 'var(--line)', overflow: 'hidden', margin: 'auto 0 14px' }}>
                    <div style={{ height: '100%', background: d.color, width: d.pct }} />
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {[d.chipA, d.chipB].map((chip) => (
                      <span key={chip} style={{ padding: '4px 9px', borderRadius: 999, border: '1px solid var(--line)', fontSize: 10.5, fontWeight: 700, whiteSpace: 'nowrap', color: 'var(--fg-3)' }}>{chip}</span>
                    ))}
                  </div>
                </div>
              )
            })}

            {/* Sticky notes. The teacher note carries his actual character. */}
            <div className="sticky-note" style={{ position: 'absolute', top: 28, insetInlineEnd: 0, zIndex: 8, display: 'flex', alignItems: 'center', gap: 9, padding: '10px 14px', background: '#E03A3A', color: '#FFF3F1', borderRadius: '16px 4px 16px 4px', transform: 'rotate(5deg)', animation: 'dnFloat 5s ease-in-out infinite', ['--r' as string]: '5deg', boxShadow: '0 14px 30px -16px rgba(0,0,0,.5)' }}>
              <Avatar {...seedAvatar('Amine Belkacem', 'boy')} size={38} />
              <span className="script" style={{ fontSize: 15, lineHeight: 1.25, textAlign: 'start' }}>{L.newFrom}<br />M. Belkacem!</span>
            </div>
            <div className="sticky-note" style={{ position: 'absolute', insetInlineStart: 0, bottom: 8, zIndex: 8, padding: '12px 16px', background: '#7A4A2B', color: '#FFF1E4', borderRadius: '4px 16px 4px 16px', transform: 'rotate(-4deg)', animation: 'dnFloat 4.4s .4s ease-in-out infinite', ['--r' as string]: '-4deg', boxShadow: '0 14px 30px -16px rgba(0,0,0,.5)' }}>
              <span className="script" style={{ fontSize: 15, lineHeight: 1.25 }}>7 {L.streakNote}<br />{L.keepGoing}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── The 20-second reel ─────────────────────────────── */}
      <section style={{ maxWidth: 1240, margin: '78px auto 0', padding: '0 32px' }}>
        <div style={{ textAlign: 'center', marginBottom: 26 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--tint)', marginBottom: 8 }}>{L.reelKicker}</div>
          <h2 className="script" style={{ fontSize: 'clamp(40px,5.6vw,78px)', lineHeight: 1, margin: 0 }}>{L.reelTitle}</h2>
        </div>

        <div style={{ position: 'relative', maxWidth: 920, margin: '0 auto', transformStyle: 'preserve-3d', animation: 'dnTilt 18s ease-in-out infinite' }}>
          <div style={{ position: 'absolute', inset: '14px 6px -18px', borderRadius: 26, background: 'radial-gradient(60% 70% at 50% 60%, var(--tint), transparent 72%)', filter: 'blur(34px)', animation: 'dnGlowPulse 6s ease-in-out infinite', pointerEvents: 'none' }} />

          <div style={{ position: 'relative', border: '2.5px solid var(--ink)', borderRadius: 20, background: 'var(--surface)', boxShadow: '8px 10px 0 0 var(--ink)', overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '11px 15px', borderBottom: '1.5px solid var(--line)' }}>
              {['var(--pink)', 'var(--amber)', 'var(--mint)'].map((c) => (
                <span key={c} style={{ width: 9, height: 9, borderRadius: '50%', background: c }} />
              ))}
              <span className="mono" style={{ marginInlineStart: 10, fontSize: 11, fontWeight: 700, color: 'var(--fg-3)' }}>dourous.net</span>
            </div>

            <div style={{ position: 'relative', height: 300, background: 'var(--bg-2)' }}>
              {/* Scene 1 — teacher uploads */}
              <div className="reel-1" style={{ position: 'absolute', inset: 0, padding: '26px 30px', animation: 'dnReel1 18s linear infinite' }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--violet)', marginBottom: 6 }}>{L.s1}</div>
                <div className="script" style={{ fontSize: 34, lineHeight: 1, marginBottom: 18 }}>{L.s1t}</div>
                <div style={{ display: 'grid', gap: 9, maxWidth: 420 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px', border: '1.5px solid var(--line)', borderRadius: 12, background: 'var(--surface)', animation: 'dnFileFly 18s linear infinite' }}>
                    <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--violet)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{L.s1f}</span>
                  </div>
                  <div style={{ padding: '11px 13px', border: '1.5px dashed var(--line-2)', borderRadius: 12, color: 'var(--fg-3)', fontSize: 12.5, fontWeight: 700 }}>{L.s1g}</div>
                </div>
              </div>

              {/* Scene 2 — student reads */}
              <div className="reel-2" style={{ position: 'absolute', inset: 0, padding: '26px 30px', animation: 'dnReel2 18s linear infinite' }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--mint)', marginBottom: 6 }}>{L.s2}</div>
                <div className="script" style={{ fontSize: 34, lineHeight: 1, marginBottom: 20 }}>{L.s2t}</div>
                <div style={{ maxWidth: 460 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, fontWeight: 700, color: 'var(--fg-3)', marginBottom: 8, whiteSpace: 'nowrap' }}>
                    <span>{L.s1f.split('—')[0].trim()}</span><span>74%</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 6, background: 'var(--line)', overflow: 'hidden' }}>
                    <div style={{ height: '100%', borderRadius: 6, background: 'var(--mint)', animation: 'dnFill 18s ease-in-out infinite' }} />
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    {[L.s2a, L.s2b].map((x) => (
                      <span key={x} style={{ padding: '6px 11px', border: '1.5px solid var(--line)', borderRadius: 999, fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', color: 'var(--fg-2)' }}>{x}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scene 3 — flashcard flips, streak ticks over */}
              <div className="reel-3" style={{ position: 'absolute', inset: 0, padding: '26px 30px', animation: 'dnReel3 18s linear infinite' }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--pink)', marginBottom: 6 }}>{L.s3}</div>
                <div className="script" style={{ fontSize: 34, lineHeight: 1, marginBottom: 20 }}>{L.s3t}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
                  <div style={{ perspective: 900 }}>
                    <div style={{ width: 186, height: 104, transformStyle: 'preserve-3d', position: 'relative', animation: 'dnFlip 18s cubic-bezier(.6,0,.3,1) infinite' }}>
                      <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', border: '2px solid var(--ink)', borderRadius: 14, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, textAlign: 'center', padding: 10 }}>{L.q}</div>
                      <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', border: '2px solid var(--ink)', borderRadius: 14, background: 'var(--mint)', color: '#06150F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, textAlign: 'center', padding: 10 }}>{L.a}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="script" style={{ height: 56, overflow: 'hidden', fontSize: 52, lineHeight: '56px', color: 'var(--pink)' }}>
                      <div style={{ animation: 'dnTick 18s cubic-bezier(.5,0,.2,1) infinite' }}><div>7</div><div>8</div></div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--fg-2)', maxWidth: 90 }}>{L.streak}</span>
                  </div>
                </div>
              </div>

              {/* The cursor that drives the whole reel. */}
              <div className="reel-cursor" style={{ position: 'absolute', top: 0, insetInlineStart: 0, pointerEvents: 'none', animation: 'dnCursor 18s cubic-bezier(.45,0,.25,1) infinite' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--fg)" stroke="var(--bg)" strokeWidth="1.4"><path d="M5 3l13 8.5-5.4.9 3 6.2-2.6 1.3-3-6.2-3.4 3.6z" /></svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Subject ticker ─────────────────────────────────── */}
      <section id="subjects" style={{ maxWidth: 1240, margin: '60px auto 0', padding: '0 32px' }}>
        <div style={{ borderRadius: 26, padding: '0 32px', display: 'flex', alignItems: 'center', gap: 20, overflow: 'hidden', height: 64, ...glass }}>
          <span className="mono" style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)', flexShrink: 0 }}>{L.subjects}</span>
          <div style={{ flex: 1, minWidth: 0, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent 0, #000 84px, #000 calc(100% - 84px), transparent 100%)', WebkitMaskImage: 'linear-gradient(90deg, transparent 0, #000 84px, #000 calc(100% - 84px), transparent 100%)' }}>
            <div style={{ display: 'flex', gap: 34, width: 'max-content', animation: 'dnMarquee 26s linear infinite' }}>
              {[...TICKER, ...TICKER].map((s, i) => (
                <span key={`${s}-${i}`} style={{ fontSize: 15, fontWeight: 800, color: `var(--${SUBJECT_COLORS[s] ?? 'mint'})`, whiteSpace: 'nowrap', flexShrink: 0 }}>{s}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ───────────────────────────────────── */}
      <section id="how" style={{ maxWidth: 1240, margin: '0 auto', padding: '84px 32px' }}>
        <div className="split" style={{ display: 'grid', gridTemplateColumns: '.8fr 1.2fr', gap: 56, alignItems: 'start' }}>
          <div className="sticky-col" style={{ position: 'sticky', top: 96 }}>
            <div className="mono" style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 14 }}>{L.howKicker}</div>
            <h2 className="script" style={{ fontSize: 'clamp(38px,4.6vw,58px)', lineHeight: 1.02, margin: '0 0 16px' }}>{L.howTitle}</h2>
            <p style={{ fontSize: 15, color: 'var(--fg-2)', margin: 0, maxWidth: 320 }}>{L.howLede}</p>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {L.steps.map((s) => (
              <div key={s.n} className="card" style={{ display: 'grid', gridTemplateColumns: '60px 1fr', gap: 22, padding: '26px 26px 26px 22px', background: 'var(--glass-bg)', borderRadius: '26px 12px 26px 12px' }}>
                <div className="script" style={{ fontSize: 40, lineHeight: 1, color: s.color }}>{s.n}</div>
                <div>
                  <h3 style={{ fontSize: 19, fontWeight: 800, letterSpacing: '-.01em', margin: '0 0 8px' }}>{s.title}</h3>
                  <p style={{ fontSize: 14.5, color: 'var(--fg-2)', margin: 0, maxWidth: 520 }}>{s.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Feature grid ───────────────────────────────────── */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px 84px' }}>
        <div className="features" style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
          {L.feats.map((f, i) => (
            <div key={f.t} className="card" style={{ background: 'var(--glass-bg)', borderRadius: i % 2 ? '12px 26px 12px 26px' : '26px 12px 26px 12px', padding: '26px 22px' }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: `color-mix(in srgb, var(--${f.c}) 22%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <span style={{ width: 15, height: 15, borderRadius: 5, background: `var(--${f.c})` }} />
              </div>
              <h3 style={{ fontSize: 16.5, fontWeight: 800, margin: '0 0 7px' }}>{f.t}</h3>
              <p style={{ fontSize: 13, color: 'var(--fg-2)', margin: 0 }}>{f.b}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Final CTA, fronted by real characters ──────────── */}
      <section id="teachers" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px 90px', textAlign: 'center' }}>
        <div className="card" style={{ background: 'var(--glass-bg)', borderRadius: '40px 18px 40px 18px', padding: '56px 32px 60px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
            {FACES.map((n, i) => (
              <div key={n} style={{ marginInlineStart: i ? -16 : 0, borderRadius: '50%', background: 'var(--surface)', border: '2.5px solid var(--ink)', display: 'grid', placeItems: 'center', width: 58, height: 58, overflow: 'hidden' }}>
                <Avatar {...seedAvatar(n)} size={56} title={n} />
              </div>
            ))}
          </div>
          <div className="mono" style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)', marginBottom: 22 }}>{L.alreadyHere}</div>

          <h2 className="script" style={{ fontSize: 'clamp(44px,6vw,72px)', lineHeight: 1, margin: '0 0 18px' }}>{L.finalTitle}</h2>
          <p style={{ fontSize: 16, color: 'var(--fg-2)', margin: '0 0 28px' }}>{L.finalLede}</p>
          <Link href="/auth/register" className="btn" style={{ display: 'inline-block', padding: '15px 30px', fontSize: 15, background: 'var(--tint)', color: '#fff', borderRadius: '18px 8px 18px 8px' }}>{L.finalBtn}</Link>
        </div>
      </section>

      <footer style={{ borderTop: '1px solid var(--line)' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '26px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <Logo size={21} />
          <span className="mono" style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--fg-3)' }}>© 2026 · Algeria</span>
        </div>
      </footer>
    </div>
  )
}

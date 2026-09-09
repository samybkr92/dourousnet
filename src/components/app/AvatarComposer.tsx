'use client'

import {
  Avatar, hairSet, DEFAULT_AVATAR, type AvatarConfig,
  SKIN_TONES, HAIR_COLORS, SHIRT_COLORS, HAT_COLORS,
  EXPRESSIONS, BEARDS, TOPS, ACCESSORIES, JEWELS, BANNERS, type Gender,
} from '@/components/avatar/Avatar'
import { bannerStyle } from '@/components/avatar/banner'
import { useUi } from '@/context/UiContext'

/**
 * Character composer.
 *
 * Every axis of the avatar system is exposed here: gender, hair, expression,
 * facial hair, garment, banner, and the four colours. The live preview is the
 * same component the rest of the app renders, so what the student builds is
 * exactly what appears in lists and on the leaderboard.
 *
 * LAYOUT. The groups used to flow into auto-fit columns, so each one landed
 * wherever it happened to fit and none of them lined up with the preview.
 * Every group is a centred band now, at a fixed number of items per row —
 * fifteen banners, five swatches — which is what makes the panel read as
 * arranged rather than as a wrap that changes shape with the window.
 */
export function AvatarComposer({
  value,
  onChange,
}: {
  value: AvatarConfig
  onChange: (next: AvatarConfig) => void
}) {
  const { lang } = useUi()
  const fr = lang === 'fr'
  const ar = lang === 'ar'
  const T = (f: string, e: string, a: string) => (fr ? f : ar ? a : e)

  const styles = hairSet(value.gender)
  const style = styles[Math.min(value.hairIdx, styles.length - 1)]
  const set = (patch: Partial<AvatarConfig>) => onChange({ ...value, ...patch })

  const label: React.CSSProperties = {
    fontFamily: 'var(--font-mono)', fontSize: 10.5, fontWeight: 700,
    letterSpacing: '.16em', textTransform: 'uppercase',
    color: 'var(--fg-3)', marginBottom: 10, display: 'block', textAlign: 'center',
  }
  const chip = (on: boolean): React.CSSProperties => ({
    padding: '9px 16px', borderRadius: 999, cursor: 'pointer',
    border: '2px solid var(--ink)', fontSize: 13.5, fontWeight: 700,
    background: on ? 'var(--tint)' : 'var(--raised)',
    color: on ? 'var(--tint-fg)' : 'var(--fg)',
    boxShadow: on ? '2px 2px 0 0 var(--ink)' : 'none',
    font: 'inherit',
  })
  const swatch = (c: string, on: boolean): React.CSSProperties => ({
    width: 36, height: 36, padding: 0, borderRadius: '11px 4px 11px 4px',
    background: c, cursor: 'pointer',
    border: '2px solid var(--ink)',
    boxShadow: on ? '0 0 0 3px var(--fg)' : 'none',
  })
  /** Every row of controls is centred and wraps from the middle outwards. */
  const row: React.CSSProperties = {
    display: 'flex', flexWrap: 'wrap', gap: 9, justifyContent: 'center',
  }

  const Group = ({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) => (
    <div style={{ width: '100%' }}>
      <span style={label}>{title}</span>
      {hint && (
        <p style={{ fontSize: 12, color: 'var(--fg-3)', margin: '-4px 0 10px', textAlign: 'center' }}>{hint}</p>
      )}
      {children}
    </div>
  )

  return (
    <div style={{ display: 'grid', gap: 26, justifyItems: 'center' }}>

      {/* The preview leads: on its own banner, in the middle, above everything
          it controls. */}
      <div style={{ display: 'grid', justifyItems: 'center', gap: 14 }}>
        <div style={{
          ...bannerStyle(value.banner),
          position: 'relative', display: 'grid', placeItems: 'center',
          width: 220, height: 220, borderRadius: '50%',
          border: '3px solid var(--ink)', boxShadow: 'var(--sh-2)',
        }}>
          <Avatar {...value} size={204} bg="transparent" title={T('Votre personnage', 'Your character', 'شخصيتك')} />
        </div>
        <div style={row}>
          {(['boy', 'girl'] as Gender[]).map((g) => (
            <button key={g} type="button" style={chip(value.gender === g)}
              // Hair sets differ per gender, so an index from the other set
              // would point at the wrong style or out of range. The beard and
              // the jewellery go for the same reason: their rows are hidden
              // after the switch, so a value left behind is one the wearer can
              // see on the face but no longer take off.
              onClick={() => set({
                gender: g,
                hairIdx: 0,
                beard: g === 'boy' ? value.beard : '',
                jewel: g === 'girl' ? value.jewel : '',
              })}>
              {g === 'boy' ? T('Garçon', 'Boy', 'ولد') : T('Fille', 'Girl', 'بنت')}
            </button>
          ))}
          <button type="button" onClick={() => onChange({ ...DEFAULT_AVATAR, gender: value.gender })}
            style={{ ...chip(false), fontWeight: 600, color: 'var(--fg-3)' }}>
            {T('Réinitialiser', 'Reset', 'إعادة')}
          </button>
        </div>
      </div>

      <Group title={`${T('Coiffure', 'Hair', 'تسريحة')} — ${style.label}`}>
        <div style={row}>
          {styles.map((h, i) => (
            <button key={h.id} type="button" onClick={() => set({ hairIdx: i })}
              title={h.label} aria-label={h.label} aria-pressed={value.hairIdx === i}
              style={{
                width: 62, height: 62, padding: 0, cursor: 'pointer',
                borderRadius: '14px 6px 14px 6px', background: 'var(--raised)',
                border: '2px solid var(--ink)',
                boxShadow: value.hairIdx === i ? '0 0 0 3px var(--tint)' : 'none',
                display: 'grid', placeItems: 'center', overflow: 'hidden',
              }}>
              <Avatar {...value} hairIdx={i} size={58} />
            </button>
          ))}
        </div>
      </Group>

      {/* Garment and expression are the two short lists, so they share a row
          rather than each taking a band of their own. */}
      <div className="composer-pair" style={{ display: 'grid', gap: 26, width: '100%' }}>
        <Group title={T('Vêtement', 'Top', 'اللباس')}>
          <div style={row}>
            {TOPS.map((t) => (
              <button key={t.v} type="button" style={chip(value.top === t.v)}
                onClick={() => set({ top: t.v })}>{t.label}</button>
            ))}
          </div>
        </Group>

        <Group title={T('Expression', 'Expression', 'التعبير')}>
          <div style={row}>
            {EXPRESSIONS.map((e) => (
              <button key={e.v} type="button" style={chip(value.expression === e.v)}
                onClick={() => set({ expression: e.v })}>{e.label}</button>
            ))}
          </div>
        </Group>
      </div>

      {/* Glasses. Every option sits on the face, so this row is the same for
          both genders and for a covered head — see accessories.tsx. */}
      <Group title={T('Lunettes', 'Glasses', 'نظارات')}>
        <div style={row}>
          {ACCESSORIES.map((a) => (
            <button key={a.v || 'none'} type="button" style={chip(value.accessory === a.v)}
              onClick={() => set({ accessory: a.v })}>{a.label}</button>
          ))}
        </div>
      </Group>

      {value.gender === 'girl' && (
        <Group title={T('Bijoux', 'Jewellery', 'مجوهرات')}>
          <div style={row}>
            {JEWELS.map((j) => (
              <button key={j.v || 'none'} type="button" style={chip(value.jewel === j.v)}
                onClick={() => set({ jewel: j.v })}>{j.label}</button>
            ))}
          </div>
        </Group>
      )}

      {value.gender === 'boy' && (
        <Group title={T('Barbe', 'Facial hair', 'اللحية')}>
          <div style={row}>
            {BEARDS.map((b) => (
              <button key={b.v || 'none'} type="button" style={chip(value.beard === b.v)}
                onClick={() => set({ beard: b.v })}>{b.label}</button>
            ))}
          </div>
        </Group>
      )}

      <Group
        title={T('Bannière', 'Banner', 'الخلفية')}
        hint={T('30 motifs — il sert aussi de fond à votre personnage.',
                '30 patterns — it doubles as your character’s background.',
                '30 نمطاً — تُستخدم أيضاً كخلفية لشخصيتك.')}
      >
        <div className="banner-grid" style={{ display: 'grid', gap: 9 }}>
          {BANNERS.map((b) => (
            <button key={b.id} type="button" title={b.id} aria-label={b.id} aria-pressed={value.banner === b.id}
              onClick={() => set({ banner: b.id })}
              style={{
                ...bannerStyle(b.id),
                aspectRatio: '1', padding: 0, borderRadius: 9,
                border: '2px solid var(--ink)', cursor: 'pointer',
                boxShadow: value.banner === b.id ? '0 0 0 3px var(--fg)' : 'none',
              }} />
          ))}
        </div>
      </Group>

      {/* The four colour axes, each five swatches to a row. */}
      <div className="composer-pair" style={{ display: 'grid', gap: 26, width: '100%' }}>
        {([
          [T('Teint', 'Skin', 'البشرة'), SKIN_TONES, 'skinC'],
          [T('Cheveux', 'Hair colour', 'لون الشعر'), HAIR_COLORS, 'hairC'],
          // Not "Top": the garment group two bands up already carries that
          // label, and two headings reading TOP is a puzzle, not a form.
          [T('Couleur du haut', 'Top colour', 'لون اللباس'), SHIRT_COLORS, 'shirtC'],
          [style.usesHat ? T('Foulard', 'Scarf', 'الحجاب') : T('Couvre-chef', 'Headwear', 'غطاء'), HAT_COLORS, 'hatC'],
        ] as const).map(([title, colors, key]) => (
          <Group key={key} title={title}>
            <div className="swatch-grid" style={{ display: 'grid', gap: 9 }}>
              {colors.map((c) => (
                <button key={c} type="button" onClick={() => set({ [key]: c } as Partial<AvatarConfig>)}
                  title={c} aria-label={c} aria-pressed={value[key] === c}
                  style={swatch(c, value[key] === c)} />
              ))}
            </div>
          </Group>
        ))}
      </div>
    </div>
  )
}

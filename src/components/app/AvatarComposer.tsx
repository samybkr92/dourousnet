'use client'

import { useState } from 'react'
import {
  Avatar, hairSet, DEFAULT_AVATAR, type AvatarConfig,
  SKIN_TONES, HAIR_COLORS, SHIRT_COLORS, HAT_COLORS,
  EXPRESSIONS, BEARDS, TOPS, BANNERS, type Gender,
} from '@/components/avatar/Avatar'
import { bannerStyle } from '@/components/avatar/banner'
import { useUi } from '@/context/UiContext'

/**
 * Character composer, from the mockup's profile screen.
 *
 * Every axis of the avatar system is exposed here: gender, hair, expression,
 * facial hair, and the four colours. The live preview is the same component
 * the rest of the app renders, so what the student builds is exactly what
 * appears in lists and on the leaderboard.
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
    fontFamily: 'var(--font-mono)', fontSize: 9.5, fontWeight: 700,
    letterSpacing: '.14em', textTransform: 'uppercase',
    color: 'var(--fg-3)', marginBottom: 8, display: 'block',
  }
  const chip = (on: boolean): React.CSSProperties => ({
    padding: '7px 12px', borderRadius: 999, cursor: 'pointer',
    border: '2px solid var(--ink)', fontSize: 12.5, fontWeight: 700,
    background: on ? 'var(--tint)' : 'var(--raised)',
    color: on ? 'var(--tint-fg)' : 'var(--fg)',
    boxShadow: on ? '2px 2px 0 0 var(--ink)' : 'none',
    font: 'inherit',
  })
  const swatch = (c: string, on: boolean): React.CSSProperties => ({
    width: 30, height: 30, padding: 0, borderRadius: '9px 3px 9px 3px',
    background: c, cursor: 'pointer',
    border: '2px solid var(--ink)',
    boxShadow: on ? '0 0 0 3px var(--fg)' : 'none',
  })

  return (
    // Centred, then divided. The preview used to sit in a column at the side
    // with every control stacked beside it in one long list. It leads now — on
    // its own banner, at the top, in the middle — and the controls sit below it
    // in groups that flow across the width instead of down it.
    <div style={{ display: 'grid', gap: 22 }}>

      <div style={{ display: 'grid', justifyItems: 'center', gap: 12 }}>
        <div style={{
          ...bannerStyle(value.banner),
          position: 'relative', display: 'grid', placeItems: 'center',
          width: 200, height: 200, borderRadius: '50%',
          border: '3px solid var(--ink)', boxShadow: 'var(--sh-2)',
        }}>
          <Avatar {...value} size={186} bg="transparent" title={T('Votre personnage', 'Your character', 'شخصيتك')} />
        </div>
        <button type="button" className="btn" onClick={() => onChange({ ...DEFAULT_AVATAR, gender: value.gender })}
          style={{ padding: '8px 18px', fontSize: 12.5, background: 'var(--raised)', color: 'var(--fg)', borderRadius: 999 }}>
          {T('Réinitialiser', 'Reset', 'إعادة')}
        </button>
      </div>

      {/* Groups, flowing across. */}
      <div className="composer-groups" style={{ display: 'grid', gap: 18, alignContent: 'start' }}>
        <div>
          <span style={label}>{T('Silhouette', 'Body', 'الشكل')}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['boy', 'girl'] as Gender[]).map((g) => (
              <button key={g} type="button" style={chip(value.gender === g)}
                // Hair sets differ per gender, so an index from the other set
                // would point at the wrong style or out of range.
                onClick={() => set({ gender: g, hairIdx: 0 })}>
                {g === 'boy' ? T('Garçon', 'Boy', 'ولد') : T('Fille', 'Girl', 'بنت')}
              </button>
            ))}
          </div>
        </div>

        <div className="span-all">
          <span style={label}>{T('Coiffure', 'Hair', 'تسريحة')} — {style.label}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {styles.map((h, i) => (
              <button key={h.id} type="button" onClick={() => set({ hairIdx: i })}
                title={h.label} aria-label={h.label} aria-pressed={value.hairIdx === i}
                style={{
                  width: 54, height: 54, padding: 0, cursor: 'pointer',
                  borderRadius: '12px 5px 12px 5px', background: 'var(--raised)',
                  border: '2px solid var(--ink)',
                  boxShadow: value.hairIdx === i ? '0 0 0 3px var(--tint)' : 'none',
                  display: 'grid', placeItems: 'center', overflow: 'hidden',
                }}>
                <Avatar {...value} hairIdx={i} size={50} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span style={label}>{T('Expression', 'Expression', 'التعبير')}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {EXPRESSIONS.map((e) => (
              <button key={e.v} type="button" style={chip(value.expression === e.v)}
                onClick={() => set({ expression: e.v })}>{e.label}</button>
            ))}
          </div>
        </div>

        <div className="span-all">
          <span style={label}>{T('Bannière', 'Banner', 'الخلفية')}</span>
          <p style={{ fontSize: 11.5, color: 'var(--fg-3)', margin: '0 0 8px' }}>
            {T('30 motifs — il sert aussi de fond à votre personnage.',
               '30 patterns — it doubles as your character\u2019s background.',
               '30 نمطاً — تُستخدم أيضاً كخلفية لشخصيتك.')}
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(46px, 1fr))', gap: 8 }}>
            {BANNERS.map((b) => (
              <button key={b.id} type="button" title={b.id} aria-label={b.id} aria-pressed={value.banner === b.id}
                onClick={() => set({ banner: b.id })}
                style={{
                  ...bannerStyle(b.id),
                  aspectRatio: '1', padding: 0, borderRadius: 8,
                  border: '2px solid var(--ink)', cursor: 'pointer',
                  boxShadow: value.banner === b.id ? '0 0 0 3px var(--fg)' : 'none',
                }} />
            ))}
          </div>
        </div>

        <div>
          <span style={label}>{T('Vêtement', 'Top', 'اللباس')}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {TOPS.map((t) => (
              <button key={t.v} type="button" style={chip(value.top === t.v)}
                onClick={() => set({ top: t.v })}>{t.label}</button>
            ))}
          </div>
        </div>

        {value.gender === 'boy' && (
          <div>
            <span style={label}>{T('Barbe', 'Facial hair', 'اللحية')}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {BEARDS.map((b) => (
                <button key={b.v || 'none'} type="button" style={chip(value.beard === b.v)}
                  onClick={() => set({ beard: b.v })}>{b.label}</button>
              ))}
            </div>
          </div>
        )}

        {([
          [T('Teint', 'Skin', 'البشرة'), SKIN_TONES, 'skinC'],
          [T('Cheveux', 'Hair colour', 'لون الشعر'), HAIR_COLORS, 'hairC'],
          [T('Haut', 'Top', 'اللباس'), SHIRT_COLORS, 'shirtC'],
          [style.usesHat ? T('Foulard', 'Scarf', 'الحجاب') : T('Couvre-chef', 'Headwear', 'غطاء'), HAT_COLORS, 'hatC'],
        ] as const).map(([title, colors, key]) => (
          <div key={key}>
            <span style={label}>{title}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {colors.map((c) => (
                <button key={c} type="button" onClick={() => set({ [key]: c } as Partial<AvatarConfig>)}
                  title={c} aria-label={c} aria-pressed={value[key] === c}
                  style={swatch(c, value[key] === c)} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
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
 * WHY IT IS TABBED. Every axis was stacked in one column: thirty haircuts,
 * ten garments, ten expressions, eleven pairs of glasses, twelve beards,
 * forty-five banners and sixty colour swatches, one band under the next. On a
 * 390px phone that measured a little over five thousand pixels — thirteen
 * screens of thumb-work to reach the colours, with the character you are
 * building scrolled off the top before you got to the second band.
 *
 * So it works the way the character editors people already use do: the
 * preview is pinned at the top and never leaves, the categories are one
 * horizontally-scrolling strip under it, and exactly one panel is mounted at a
 * time. Same controls, same order, no options removed — but the tallest panel
 * is now the haircuts at around six hundred pixels, and every other one fits a
 * phone screen without scrolling at all.
 *
 * Mounting one panel rather than hiding six also means the thirty hair
 * thumbnails — each a full Avatar — are only rendered while you are actually
 * looking at them.
 *
 * Everything centres: the strip, the panels, the grids and the labels.
 */

type TabId = 'hair' | 'face' | 'glasses' | 'trait' | 'top' | 'colour' | 'banner'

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

  const [tab, setTab] = useState<TabId>('hair')

  /**
   * The pinned stage has to clear the app bar.
   *
   * It was `top: 0`, and the bar is itself sticky at `top: 0` with a higher
   * z-index, so the portrait slid underneath it and vanished — the sticky was
   * working, it was just pinning behind something opaque.
   *
   * The bar's height is not a constant: it depends on the language, on whether
   * the nav has wrapped, and on the breakpoint. So it is measured rather than
   * guessed, and re-measured whenever it changes size.
   */
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = root.current
    if (!el) return
    // Not el.closest('.dn'): the card the composer sits in is itself `.card
    // dn`, so closest() returned the card, which contains no header, and the
    // variable was never set. The shell root is `.dn.app`.
    const bar =
      document.querySelector<HTMLElement>('.dn.app > header') ??
      document.querySelector<HTMLElement>('header')
    if (!bar) return
    const apply = () => el.style.setProperty('--stage-top', `${Math.round(bar.getBoundingClientRect().height)}px`)
    apply()
    const ro = new ResizeObserver(apply)
    ro.observe(bar)
    return () => ro.disconnect()
  }, [])

  const styles = hairSet(value.gender)
  const style = styles[Math.min(value.hairIdx, styles.length - 1)]
  const set = (patch: Partial<AvatarConfig>) => onChange({ ...value, ...patch })

  const chip = (on: boolean): React.CSSProperties => ({
    padding: '8px 15px', borderRadius: 999, cursor: 'pointer',
    border: '2px solid var(--ink)', fontSize: 13, fontWeight: 700,
    background: on ? 'var(--tint)' : 'var(--raised)',
    color: on ? 'var(--tint-fg)' : 'var(--fg)',
    boxShadow: on ? '2px 2px 0 0 var(--ink)' : 'none',
    font: 'inherit', whiteSpace: 'nowrap',
  })
  const swatch = (c: string, on: boolean): React.CSSProperties => ({
    width: 36, height: 36, padding: 0, borderRadius: '11px 4px 11px 4px',
    background: c, cursor: 'pointer',
    border: '2px solid var(--ink)',
    boxShadow: on ? '0 0 0 3px var(--fg)' : 'none',
  })
  /** Every row of controls is centred and wraps from the middle outwards. */
  const row: React.CSSProperties = {
    display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center',
  }
  const label: React.CSSProperties = {
    fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 700,
    letterSpacing: '.16em', textTransform: 'uppercase',
    color: 'var(--fg-3)', marginBottom: 9, display: 'block', textAlign: 'center',
  }

  /**
   * A picker whose tiles are the character actually wearing the option.
   *
   * A row of chips reading "Aviator / Browline / Rimless" asks the wearer to
   * imagine the difference, and half of these are a few units of SVG across —
   * nobody can tell a Van Dyke from a goatee by name. Every tile renders the
   * full Avatar with one field changed, so choosing is looking.
   *
   * `crop` scales the portrait inside the tile about the part being chosen:
   * a beard tile is no use showing the shoulders. The transform is CSS on the
   * svg, with transform-origin as a percentage of the box, so it stays sharp
   * and costs no extra geometry — the face sits at 50%/42% of the 120 grid,
   * the collar at 50%/76%.
   */
  const Pick = <K extends keyof AvatarConfig>({
    field, options, crop,
  }: {
    field: K
    options: { v: AvatarConfig[K]; label: string }[]
    crop: 'face' | 'bust' | 'full'
  }) => (
    <div className="pick-grid">
      {options.map((o) => (
        <button
          key={String(o.v) || 'none'}
          type="button"
          onClick={() => set({ [field]: o.v } as Partial<AvatarConfig>)}
          title={o.label}
          aria-label={o.label}
          aria-pressed={value[field] === o.v}
          className={`pick zoom-${crop}`}
        >
          {/* The portrait is wrapped rather than sitting directly in the
              tile. It is scaled to crop to the part being chosen, which makes
              it wider and taller than its own row — and a transformed element
              paints above plain inline content, so the enlarged artwork was
              covering the bottom half of the caption under it. The wrapper
              gives the crop a box of its own to be clipped to. */}
          <span className="pick-art">
            <Avatar {...value} {...{ [field]: o.v }} size={80} />
          </span>
          <span className="pick-label">{o.label}</span>
        </button>
      ))}
    </div>
  )

  const Group = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div style={{ width: '100%', display: 'grid', justifyItems: 'center' }}>
      <span style={label}>{title}</span>
      <div style={{ width: '100%', display: 'grid', justifyItems: 'center' }}>{children}</div>
    </div>
  )

  // The strip. `trait` swaps with the gender, so the tab is never a dead one.
  const tabs: { id: TabId; label: string }[] = [
    { id: 'hair', label: T('Coiffure', 'Hair', 'تسريحة') },
    { id: 'face', label: T('Visage', 'Face', 'الوجه') },
    { id: 'glasses', label: T('Accessoires', 'Accessories', 'إكسسوارات') },
    {
      id: 'trait',
      label: value.gender === 'girl'
        ? T('Bijoux', 'Jewellery', 'مجوهرات')
        : T('Barbe', 'Beard', 'اللحية'),
    },
    { id: 'top', label: T('Vêtement', 'Top', 'اللباس')},
    { id: 'colour', label: T('Couleurs', 'Colours', 'الألوان') },
    { id: 'banner', label: T('Fond', 'Banner', 'الخلفية') },
  ]

  return (
    <div className="composer" ref={root}>

      {/* The preview leads and stays: pinned, so the character never scrolls
          away from the control you are using on it. */}
      <div className="composer-stage">
        <div className="composer-portrait" style={bannerStyle(value.banner)}>
          <Avatar {...value} size={188} bg="transparent" title={T('Votre personnage', 'Your character', 'شخصيتك')} />
        </div>

        <div style={{ ...row, gap: 7 }}>
          {(['boy', 'girl'] as Gender[]).map((g) => (
            <button key={g} type="button" style={chip(value.gender === g)}
              // Hair sets differ per gender, so an index from the other set
              // would point at the wrong style or out of range. The beard and
              // the jewellery go for the same reason: their tab is relabelled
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

        {/* One strip, scrolled sideways on a phone rather than wrapped into
            three rows that push the panel further down the screen. */}
        <div className="composer-tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              style={chip(tab === t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="composer-panel">
        {tab === 'hair' && (
          <Group title={style.label}>
            <div className="hair-grid">
              {styles.map((h, i) => (
                <button key={h.id} type="button" onClick={() => set({ hairIdx: i })}
                  title={h.label} aria-label={h.label} aria-pressed={value.hairIdx === i}
                  style={{
                    width: '100%', aspectRatio: '1', padding: 0, cursor: 'pointer',
                    borderRadius: '14px 6px 14px 6px', background: 'var(--raised)',
                    border: '2px solid var(--ink)',
                    boxShadow: value.hairIdx === i ? '0 0 0 3px var(--tint)' : 'none',
                    display: 'grid', placeItems: 'center', overflow: 'hidden',
                  }}>
                  <Avatar {...value} hairIdx={i} size={56} />
                </button>
              ))}
            </div>
          </Group>
        )}

        {tab === 'face' && (
          <Group title={T('Expression', 'Expression', 'التعبير')}>
            <Pick field="expression" options={EXPRESSIONS} crop="face" />
          </Group>
        )}

        {/* Glasses. Every option sits on the face, so this panel is the same
            for both genders and for a covered head — see accessories.tsx. */}
        {tab === 'glasses' && (
          <Group title={T('Accessoires', 'Accessories', 'إكسسوارات')}>
            <Pick field="accessory" options={ACCESSORIES} crop="face" />
          </Group>
        )}

        {tab === 'trait' && value.gender === 'girl' && (
          <Group title={T('Bijoux', 'Jewellery', 'مجوهرات')}>
            <Pick field="jewel" options={JEWELS} crop="bust" />
          </Group>
        )}

        {tab === 'trait' && value.gender === 'boy' && (
          <Group title={T('Barbe', 'Facial hair', 'اللحية')}>
            <Pick field="beard" options={BEARDS} crop="face" />
          </Group>
        )}

        {tab === 'top' && (
          <Group title={T('Vêtement', 'Top', 'اللباس')}>
            <Pick field="top" options={TOPS} crop="bust" />
          </Group>
        )}

        {tab === 'colour' && (
          <div className="colour-groups">
            {([
              [T('Teint', 'Skin', 'البشرة'), SKIN_TONES, 'skinC'],
              [T('Cheveux', 'Hair colour', 'لون الشعر'), HAIR_COLORS, 'hairC'],
              // Not "Top": the garment tab already carries that label, and two
              // headings reading TOP is a puzzle, not a form.
              [T('Couleur du haut', 'Top colour', 'لون اللباس'), SHIRT_COLORS, 'shirtC'],
              [style.usesHat ? T('Foulard', 'Scarf', 'الحجاب') : T('Couvre-chef', 'Headwear', 'غطاء'), HAT_COLORS, 'hatC'],
            ] as const).map(([title, colors, key]) => (
              <Group key={key} title={title}>
                <div className="swatch-grid" style={{ display: 'grid', gap: 8 }}>
                  {colors.map((c) => (
                    <button key={c} type="button" onClick={() => set({ [key]: c } as Partial<AvatarConfig>)}
                      title={c} aria-label={c} aria-pressed={value[key] === c}
                      style={swatch(c, value[key] === c)} />
                  ))}
                </div>
              </Group>
            ))}
          </div>
        )}

        {tab === 'banner' && (
          <Group title={T('45 motifs', '45 patterns', '45 نمطاً')}>
            <div className="banner-grid" style={{ display: 'grid', gap: 8 }}>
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
        )}
      </div>
    </div>
  )
}

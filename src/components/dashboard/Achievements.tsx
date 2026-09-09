import React from 'react'

/**
 * Badges, earned from things that actually happened.
 *
 * Every value here is counted from rows — lessons opened, lessons published,
 * files shared, people reached, days in a row. Nothing is awarded for showing
 * up, and nothing is invented: a badge you have not earned shows how far off
 * it is rather than a number somebody made up, because a fake trophy is worth
 * less than an honest empty one.
 */
export type Badge = {
  id: string
  /** The glyph. One character, so the row stays a row. */
  icon: string
  label: string
  /** What it took, shown under the label once earned. */
  hint: string
  have: number
  need: number
  tone: 'violet' | 'mint' | 'pink' | 'sky' | 'amber' | 'coral'
}

export function Achievements({ badges, title, sub }: { badges: Badge[]; title: string; sub: string }) {
  const earned = badges.filter((b) => b.have >= b.need).length

  return (
    <section
      style={{
        background: 'var(--glass-bg)',
        border: '2.5px solid var(--ink)',
        borderRadius: '26px 12px 26px 12px',
        boxShadow: 'var(--sh-accent)',
        padding: 22,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div className="mono" style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' }}>
            {sub}
          </div>
          <h2 className="script" style={{ fontSize: 26, margin: '4px 0 0', lineHeight: 1.1 }}>{title}</h2>
        </div>
        <span className="mono" style={{ fontSize: 11.5, color: 'var(--fg-3)' }}>
          {earned}/{badges.length}
        </span>
      </div>

      {/* Twelve badges in a shape that reads as a set: six across on a desktop
          (two rows), four on a tablet (three), two on a phone (six). auto-fill
          gave whatever the width happened to allow, so the last row was
          usually a ragged one or two. */}
      <div className="badge-grid" style={{ display: 'grid', gap: 10, marginTop: 16 }}>
        {badges.map((b) => {
          const done = b.have >= b.need
          const pct = Math.max(0, Math.min(100, Math.round((b.have / Math.max(1, b.need)) * 100)))
          return (
            <div
              key={b.id}
              title={done ? b.hint : `${b.have} / ${b.need}`}
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 6,
                padding: '14px 10px 12px',
                border: '2px solid var(--ink)',
                borderRadius: '16px 7px 16px 7px',
                background: done ? `color-mix(in srgb, var(--${b.tone}) 18%, var(--raised))` : 'var(--raised)',
                boxShadow: done ? '3px 3px 0 0 var(--ink)' : 'none',
                // An unearned badge is present but quiet: it says what is
                // possible without pretending to be a reward.
                opacity: done ? 1 : 0.62,
              }}
            >
              <span
                style={{
                  width: 40,
                  height: 40,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: '50%',
                  border: '2px solid var(--ink)',
                  background: done ? `var(--${b.tone})` : 'var(--surface)',
                  fontSize: 19,
                  filter: done ? 'none' : 'grayscale(1)',
                }}
              >
                {b.icon}
              </span>

              <span style={{ fontWeight: 800, fontSize: 12.5, textAlign: 'center', lineHeight: 1.25 }}>{b.label}</span>

              {done ? (
                <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)', textAlign: 'center' }}>{b.hint}</span>
              ) : (
                <>
                  <div style={{ width: '100%', height: 6, border: '1.5px solid var(--ink)', borderRadius: 999, overflow: 'hidden', background: 'var(--line)' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: `var(--${b.tone})` }} />
                  </div>
                  <span className="mono" style={{ fontSize: 9.5, color: 'var(--fg-3)' }}>{b.have}/{b.need}</span>
                </>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

/**
 * Placeholder shown while a route's data is on its way.
 *
 * Only /dashboard had a loading state, so every other page rendered nothing at
 * all until its server fetch came back — click Library, wait, then the page
 * appears at once. Roughly half that wait is the distance to the database, and
 * no amount of query tuning removes it, but showing the page's shape
 * immediately makes the navigation feel like it happened when it was asked
 * for rather than half a second later.
 *
 * Deliberately shaped like the page it stands in for, so the layout does not
 * jump when the real content arrives.
 */

const bar = (w: string | number, h = 14, r = 8): React.CSSProperties => ({
  width: w,
  height: h,
  borderRadius: r,
  background: 'var(--surface-2)',
})

export function PageSkeleton({
  cards = 6,
  columns = 'repeat(auto-fill, minmax(280px, 1fr))',
  aside = false,
}: {
  /** How many placeholder cards to draw. */
  cards?: number
  /** Grid shape of the card area. */
  columns?: string
  /** Draw a narrower second column, for pages that have one. */
  aside?: boolean
}) {
  const card = (
    <div style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)', borderRadius: 'var(--r-2xl)', padding: '1.25rem', display: 'grid', gap: 10 }}>
      <div style={bar(70, 10)} />
      <div style={bar('80%', 18)} />
      <div style={bar('55%', 12)} />
      <div style={bar('100%', 8, 999)} />
    </div>
  )

  const body = (
    <div style={{ display: 'grid', gridTemplateColumns: columns, gap: 14 }}>
      {Array.from({ length: cards }).map((_, i) => (
        <div key={i}>{card}</div>
      ))}
    </div>
  )

  return (
    // aria-busy so a screen reader announces the wait instead of reading out
    // a page made entirely of empty boxes.
    <div style={{ display: 'grid', gap: 18, width: '100%' }} aria-busy="true" aria-live="polite">
      <span className="sr-only">Chargement… / Loading…</span>

      <section style={{ background: 'var(--bg-alt)', border: '1px solid var(--border)', borderRadius: 'var(--r-2xl)', padding: '1.6rem 1.8rem', display: 'grid', gap: 10 }}>
        <div style={bar(90, 10)} />
        <div style={bar(260, 34, 12)} />
        <div style={bar(180, 13)} />
      </section>

      {aside ? (
        <div className="dash-split" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 18, alignItems: 'start' }}>
          {body}
          <div style={{ display: 'grid', gap: 14 }}>
            {card}
            {card}
          </div>
        </div>
      ) : (
        body
      )}
    </div>
  )
}

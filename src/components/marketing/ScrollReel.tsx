'use client'

import { useEffect, useRef } from 'react'

/**
 * Scroll-scrubbed product reel.
 *
 * A tall outer section pins an inner viewport; scroll position through that
 * section drives a 0..1 progress value that scrubs three scenes, the device's
 * 3D rotation, the progress bar fill, the flashcard flip and the streak tick.
 *
 * Progress is written straight to the DOM inside a rAF callback rather than
 * held in React state — a scroll handler that calls setState re-renders the
 * whole tree on every frame and drops the animation to single digits.
 */

type Copy = {
  s1: string; s1t: string; s1f: string; s1g: string
  s2: string; s2t: string; s2a: string; s2b: string
  s3: string; s3t: string; q: string; a: string; streak: string
}

/** Ramp 0..1 across [a,b], clamped outside it. */
function seg(p: number, a: number, b: number) {
  return Math.max(0, Math.min(1, (p - a) / (b - a)))
}

export function ScrollReel({ copy, label }: { copy: Copy; label: string }) {
  const outer = useRef<HTMLDivElement>(null)
  const device = useRef<HTMLDivElement>(null)
  const scenes = useRef<(HTMLDivElement | null)[]>([])
  const bar = useRef<HTMLDivElement>(null)
  const card = useRef<HTMLDivElement>(null)
  const tick = useRef<HTMLDivElement>(null)
  const cursor = useRef<HTMLDivElement>(null)
  const dots = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const el = outer.current
    if (!el) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0

    const draw = () => {
      frame = 0
      const r = el.getBoundingClientRect()
      const travel = r.height - window.innerHeight
      // 0 when the section's top hits the viewport top, 1 when its bottom does.
      const p = travel > 0 ? Math.max(0, Math.min(1, -r.top / travel)) : 0

      // Scene cross-fade. Each scene owns a third, with a short overlap.
      const o = [
        1 - seg(p, 0.28, 0.36),
        seg(p, 0.28, 0.36) - seg(p, 0.61, 0.69),
        seg(p, 0.61, 0.69),
      ]
      scenes.current.forEach((s, i) => {
        if (!s) return
        s.style.opacity = String(Math.max(0, o[i]))
        // Keep hidden scenes out of the a11y tree and off the hit-test path.
        s.style.visibility = o[i] > 0.01 ? 'visible' : 'hidden'
      })

      dots.current.forEach((d, i) => {
        if (d) d.style.background = o[i] > 0.5 ? 'var(--fg)' : 'var(--line-2)'
      })

      if (!reduced) {
        // The device turns through the scroll, so depth tracks the story.
        const yaw = -9 + p * 18
        const pitch = 3 - Math.abs(p - 0.5) * 5
        if (device.current) {
          device.current.style.transform =
            `perspective(1600px) rotateY(${yaw.toFixed(2)}deg) rotateX(${pitch.toFixed(2)}deg)`
        }
        // Scene 2: the reader's progress bar fills as you scroll.
        if (bar.current) bar.current.style.width = `${(8 + seg(p, 0.36, 0.6) * 66).toFixed(1)}%`
        // Scene 3: the card flips, then the streak rolls 7 -> 8.
        if (card.current) {
          card.current.style.transform = `rotateY(${(seg(p, 0.74, 0.86) * 180).toFixed(1)}deg)`
        }
        if (tick.current) {
          tick.current.style.transform = `translateY(${(-56 * seg(p, 0.88, 0.96)).toFixed(1)}px)`
        }
        if (cursor.current) {
          // A path that visits each scene's focal point in turn.
          const pts: [number, number][] = [[28, 150], [210, 96], [250, 130], [430, 176], [300, 214], [150, 150]]
          const t = p * (pts.length - 1)
          const i = Math.min(pts.length - 2, Math.floor(t))
          const f = t - i
          const x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f
          const y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f
          cursor.current.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`
        }
      }
    }

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw)
    }

    draw()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  const sceneBase: React.CSSProperties = {
    position: 'absolute', inset: 0, padding: '26px 30px',
    // Centred so a short scene does not leave a block of empty panel below it.
    display: 'flex', flexDirection: 'column', justifyContent: 'center',
    transition: 'opacity .18s linear',
  }

  return (
    /* 300vh of travel gives the three scenes room to breathe while pinned. */
    <div ref={outer} style={{ position: 'relative', height: '220vh' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
        <div style={{ position: 'relative', width: 'min(920px, 92vw)' }}>
          <div style={{ position: 'absolute', inset: '14px 6px -18px', borderRadius: 26, background: 'radial-gradient(60% 70% at 50% 60%, var(--tint), transparent 72%)', filter: 'blur(34px)', animation: 'dnGlowPulse 6s ease-in-out infinite', pointerEvents: 'none' }} />

          <div ref={device} style={{ position: 'relative', border: '2.5px solid var(--ink)', borderRadius: 20, background: 'var(--surface)', boxShadow: '8px 10px 0 0 var(--ink)', overflow: 'hidden', transformStyle: 'preserve-3d', willChange: 'transform' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '11px 15px', borderBottom: '1.5px solid var(--line)' }}>
              {['var(--pink)', 'var(--amber)', 'var(--mint)'].map((c) => (
                <span key={c} style={{ width: 9, height: 9, borderRadius: '50%', background: c }} />
              ))}
              <span className="mono" style={{ marginInlineStart: 10, fontSize: 11, fontWeight: 700, color: 'var(--fg-3)' }}>dourous.net</span>
            </div>

            <div style={{ position: 'relative', height: 'min(300px, 38vh)', minHeight: 240, background: 'var(--bg-2)' }}>
              {/* Scene 1 — the teacher uploads */}
              <div ref={(n) => { scenes.current[0] = n }} style={sceneBase}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--violet)', marginBottom: 6 }}>{copy.s1}</div>
                <div className="script" style={{ fontSize: 34, lineHeight: 1, marginBottom: 18 }}>{copy.s1t}</div>
                <div style={{ display: 'grid', gap: 9, maxWidth: 420 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '11px 13px', border: '1.5px solid var(--line)', borderRadius: 12, background: 'var(--surface)' }}>
                    <span style={{ width: 26, height: 26, borderRadius: 8, background: 'var(--violet)', flexShrink: 0 }} />
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{copy.s1f}</span>
                  </div>
                  <div style={{ padding: '11px 13px', border: '1.5px dashed var(--line-2)', borderRadius: 12, color: 'var(--fg-3)', fontSize: 12.5, fontWeight: 700 }}>{copy.s1g}</div>
                </div>
              </div>

              {/* Scene 2 — the student reads */}
              <div ref={(n) => { scenes.current[1] = n }} style={{ ...sceneBase, opacity: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--mint)', marginBottom: 6 }}>{copy.s2}</div>
                <div className="script" style={{ fontSize: 34, lineHeight: 1, marginBottom: 20 }}>{copy.s2t}</div>
                <div style={{ maxWidth: 460 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: 12, fontWeight: 700, color: 'var(--fg-3)', marginBottom: 8, whiteSpace: 'nowrap' }}>
                    <span>{copy.s1f.split('—')[0].trim()}</span><span>74%</span>
                  </div>
                  <div style={{ height: 10, borderRadius: 6, background: 'var(--line)', overflow: 'hidden' }}>
                    <div ref={bar} style={{ height: '100%', width: '8%', borderRadius: 6, background: 'var(--mint)' }} />
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                    {[copy.s2a, copy.s2b].map((x) => (
                      <span key={x} style={{ padding: '6px 11px', border: '1.5px solid var(--line)', borderRadius: 999, fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', color: 'var(--fg-2)' }}>{x}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Scene 3 — it sticks */}
              <div ref={(n) => { scenes.current[2] = n }} style={{ ...sceneBase, opacity: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--pink)', marginBottom: 6 }}>{copy.s3}</div>
                <div className="script" style={{ fontSize: 34, lineHeight: 1, marginBottom: 20 }}>{copy.s3t}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 22, flexWrap: 'wrap' }}>
                  <div style={{ perspective: 900 }}>
                    <div ref={card} style={{ width: 186, height: 104, transformStyle: 'preserve-3d', position: 'relative', willChange: 'transform' }}>
                      <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', border: '2px solid var(--ink)', borderRadius: 14, background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, textAlign: 'center', padding: 10 }}>{copy.q}</div>
                      <div style={{ position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', border: '2px solid var(--ink)', borderRadius: 14, background: 'var(--mint)', color: '#06150F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 800, textAlign: 'center', padding: 10 }}>{copy.a}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="script" style={{ height: 56, overflow: 'hidden', fontSize: 52, lineHeight: '56px', color: 'var(--pink)' }}>
                      <div ref={tick} style={{ willChange: 'transform' }}><div>7</div><div>8</div></div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--fg-2)', maxWidth: 90 }}>{copy.streak}</span>
                  </div>
                </div>
              </div>

              <div ref={cursor} style={{ position: 'absolute', top: 0, insetInlineStart: 0, pointerEvents: 'none', willChange: 'transform' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="var(--fg)" stroke="var(--bg)" strokeWidth="1.4"><path d="M5 3l13 8.5-5.4.9 3 6.2-2.6 1.3-3-6.2-3.4 3.6z" /></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Scene indicator, so the pinned section reads as a sequence with an end. */}
        <div role="group" aria-label={label} style={{ display: 'flex', gap: 7 }}>
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              ref={(n) => { dots.current[i] = n }}
              aria-label={`${label} ${i + 1}/3`}
              onClick={() => {
                const el = outer.current
                if (!el) return
                const travel = el.offsetHeight - window.innerHeight
                window.scrollTo({ top: el.offsetTop + travel * (i === 0 ? 0.08 : i === 1 ? 0.48 : 0.9), behavior: 'smooth' })
              }}
              style={{ width: 26, height: 6, padding: 0, borderRadius: 999, border: '1.5px solid var(--ink)', background: 'var(--line-2)', cursor: 'pointer' }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

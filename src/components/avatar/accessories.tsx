import { INK, STROKE, type AccessoryId } from './palette'

/**
 * Glasses and face details.
 *
 * WHY THESE AND NOT EARRINGS OR HEADPHONES. Every accessory here sits on the
 * FACE plane — between the brows at y 43 and the cheeks at y 62, inside
 * x 36-84. Nothing reaches the ears, the crown or the neck. That is what lets
 * one set work with all forty haircuts and, above all, with the hijab: a
 * covered style hides the ears and the hairline entirely, so an earring or a
 * headphone band would either disappear under the fabric or sit on top of it
 * and read as a mistake. Glasses sit in front of a face whatever surrounds it.
 *
 * They are drawn LAST, above the hairline layer, because a fringe reaching
 * y 38-42 would otherwise cross the top rim on the longer cuts.
 *
 * The eyes are at x 50.5 and 69.5, y 54. Lenses are centred on those.
 */
export function Accessory({ id, color }: { id: AccessoryId; color: string }) {
  if (!id) return null

  const line = {
    stroke: color,
    strokeWidth: STROKE * 0.82,
    fill: 'none',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  /** The bridge and arms every pair shares, so they read as one family. */
  const frame = (
    <>
      <path d="M 57.2 53 Q 60 51.4 62.8 53" {...line} />
      <path d="M 41.6 52 L 36.4 50.4" {...line} />
      <path d="M 78.4 52 L 83.6 50.4" {...line} />
    </>
  )

  switch (id) {
    case 'round':
      return (
        <g>
          <circle cx={50.5} cy={54} r={8} {...line} />
          <circle cx={69.5} cy={54} r={8} {...line} />
          {frame}
        </g>
      )

    case 'square':
      return (
        <g>
          <rect x={42} y={47.4} width={17} height={13.2} rx={2.6} {...line} />
          <rect x={61} y={47.4} width={17} height={13.2} rx={2.6} {...line} />
          {frame}
        </g>
      )

    // Lenses with no rim beneath: only the top bar and the bridge are drawn.
    case 'rimless':
      return (
        <g>
          <path d="M 42.6 50.4 H 58.4 A 7 7 0 0 1 42.6 50.4 Z" {...line} />
          <path d="M 61.6 50.4 H 77.4 A 7 7 0 0 1 61.6 50.4 Z" {...line} />
          {frame}
        </g>
      )

    // Filled lenses. The catchlight stops them reading as two black holes.
    case 'sun':
      return (
        <g>
          <rect x={41.6} y={47.6} width={17.4} height={12.8} rx={5.4} fill={color} stroke={INK} strokeWidth={STROKE * 0.82} />
          <rect x={61} y={47.6} width={17.4} height={12.8} rx={5.4} fill={color} stroke={INK} strokeWidth={STROKE * 0.82} />
          <path d="M 44.4 50.6 L 48.6 50.6 M 63.8 50.6 L 68 50.6" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.5} />
          <path d="M 57.2 53 Q 60 51.4 62.8 53 M 41.6 52 L 36.4 50.4 M 78.4 52 L 83.6 50.4"
            stroke={INK} strokeWidth={STROKE * 0.82} fill="none" strokeLinecap="round" />
        </g>
      )

    // Half-moons sitting low, the way reading glasses are worn.
    case 'half':
      return (
        <g>
          <path d="M 42.6 54.6 A 8 8 0 0 0 58.4 54.6 Z" {...line} />
          <path d="M 61.6 54.6 A 8 8 0 0 0 77.4 54.6 Z" {...line} />
          <path d="M 58.4 54.6 H 61.6" {...line} />
          <path d="M 42.6 54.6 L 36.8 51.6 M 77.4 54.6 L 83.2 51.6" {...line} />
        </g>
      )

    // Heavy frames: the weight is the point, so the rim is drawn thicker.
    case 'thick':
      return (
        <g stroke={color} strokeWidth={STROKE * 1.25} fill="none" strokeLinejoin="round">
          <rect x={41.4} y={46.8} width={18} height={14.4} rx={3} />
          <rect x={60.6} y={46.8} width={18} height={14.4} rx={3} />
          <path d="M 59.4 53 H 60.6" strokeLinecap="round" />
          <path d="M 41.4 51.4 L 36 49.6 M 78.6 51.4 L 84 49.6" strokeLinecap="round" />
        </g>
      )

    // Upswept outer corners.
    case 'cat':
      return (
        <g>
          <path d="M 42.4 52 C 42.4 47.6 47 47 50.6 47 C 55.4 47 58.6 49 58.6 52.4 C 58.6 57.6 54.6 60.6 50 60.6 C 45.4 60.6 42.4 57.4 42.4 52 Z M 40.6 47.4 L 45.4 49.4" {...line} />
          <path d="M 77.6 52 C 77.6 47.6 73 47 69.4 47 C 64.6 47 61.4 49 61.4 52.4 C 61.4 57.6 65.4 60.6 70 60.6 C 74.6 60.6 77.6 57.4 77.6 52 Z M 79.4 47.4 L 74.6 49.4" {...line} />
          <path d="M 58.6 52.4 Q 60 51.2 61.4 52.4" {...line} />
        </g>
      )

    // One continuous wrap-around lens.
    case 'sport':
      return (
        <g>
          <path d="M 40.6 50.6 C 46 47 74 47 79.4 50.6 C 78.6 57.4 74 60.8 69 60.8 C 64.6 60.8 62.4 58 60 58 C 57.6 58 55.4 60.8 51 60.8 C 46 60.8 41.4 57.4 40.6 50.6 Z" fill={color} stroke={INK} strokeWidth={STROKE * 0.82} strokeLinejoin="round" />
          <path d="M 45.4 51.6 Q 52 49.6 58 50.4" stroke="#FFFFFF" strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.45} />
        </g>
      )

    // Not glasses. Face details, so somebody who wears none still has a choice.
    case 'freckles':
      return (
        <g fill={color} opacity={0.75}>
          {[[45.6, 61.4], [49, 63], [52.4, 61.6], [67.6, 61.6], [71, 63], [74.4, 61.4]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={1.15} />
          ))}
        </g>
      )

    case 'mole':
      return <circle cx={71.4} cy={68.6} r={1.6} fill={color} />

    default:
      return null
  }
}

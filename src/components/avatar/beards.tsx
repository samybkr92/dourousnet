import { INK, STROKE, shade, type BeardId } from './palette'

/**
 * Facial hair, drawn against the shared head path (an oval spanning x 35-85,
 * y 23-81, centred on 60/52). The mouth sits around y 66-70 and the chin ends
 * at y 81.6.
 *
 * Beards render *under* <Face>, so the mouth stays readable on top of a full
 * beard rather than being swallowed by it.
 *
 * Redrawn for the same reason as the hair: every style used to be a thin
 * outline hugging the same jaw, so at avatar size they were one dark smudge
 * and "Full" and "Thick" were indistinguishable. Each now differs in where it
 * sits and how far it extends - a patch under the lip, a ring round the mouth,
 * a jaw beard, one that hangs past the chin onto the neck, a moustache alone,
 * or speckled stubble.
 */
export function Beard({ id, color }: { id: BeardId; color: string }) {
  if (!id) return null

  const fill = color
  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  /** Subtle inner shadow so a solid beard doesn't read as a flat sticker. */
  const inner = shade(color, 0.22)

  /** Shared moustache, used by the styles that ring the mouth. */
  const moustache = (
    <path
      d="M 60 65.4 C 55.6 61.6 50 62 47.9 64.6 C 46.3 66.7 48.2 69 51.4 68.5 C 55 67.95 57.9 66.7 60 65.4 C 62.1 66.7 65 67.95 68.6 68.5 C 71.8 69 73.7 66.7 72.1 64.6 C 70 62 64.4 61.6 60 65.4 Z"
      fill={fill}
      {...edge}
    />
  )

  switch (id) {
    // Speckle only. Reads as a shadow along the jaw at any size, and is the
    // one option that does not change the silhouette at all.
    case 'stubble':
      return (
        <g opacity={0.5}>
          <path
            d="M 39 56 C 40.6 71 49 82 60 82 C 71 82 79.4 71 81 56 C 78.6 63 73 66.6 66.6 67.6 C 62.6 68.2 57.4 68.2 53.4 67.6 C 47 66.6 41.4 63 39 56 Z"
            fill={fill}
          />
        </g>
      )

    // A moustache on its own: wider and heavier than the one inside the ring
    // styles, with the ends curling up so it reads at 40px.
    case 'moustache2':
      return (
        <path
          d="M 60 64.6 C 54.6 60.4 47.4 60.4 44.6 63.4 C 42.2 66 43.4 69.6 47.4 69.8 C 43.6 67.4 45 64.6 48.6 64.6 C 52.6 64.6 56.6 66.4 60 68.6 C 63.4 66.4 67.4 64.6 71.4 64.6 C 75 64.6 76.4 67.4 72.6 69.8 C 76.6 69.6 77.8 66 75.4 63.4 C 72.6 60.4 65.4 60.4 60 64.6 Z"
          fill={fill}
          {...edge}
        />
      )

    // Soul patch plus a small chin puff. Sits entirely below the mouth and
    // never touches the jaw, which is what separates it from the ring styles.
    case 'chin':
      return (
        <g>
          <path d="M 56.6 71 C 58 70.2 62 70.2 63.4 71 C 64 72.6 62.6 74 60 74 C 57.4 74 56 72.6 56.6 71 Z" fill={fill} {...edge} />
          <path
            d="M 53.4 76.6 C 55.4 75.4 64.6 75.4 66.6 76.6 C 67.8 79.8 64.8 83 60 83 C 55.2 83 52.2 79.8 53.4 76.6 Z"
            fill={fill}
            {...edge}
          />
        </g>
      )

    // A ring round the mouth: moustache joined to the chin by two narrow
    // straps, with the cheeks left bare.
    case 'goatee1':
      return (
        <g>
          <path
            d="M 50.6 63.4 C 49.4 70 51 77.4 55 81.4 C 57.4 83.4 62.6 83.4 65 81.4 C 69 77.4 70.6 70 69.4 63.4 C 68.6 69.4 67 74.6 64.6 77.4 C 62.6 79.4 57.4 79.4 55.4 77.4 C 53 74.6 51.4 69.4 50.6 63.4 Z"
            fill={fill}
            {...edge}
          />
          {moustache}
        </g>
      )

    // A jaw beard: follows the head's own curve and stops at the chin.
    case 'full':
      return (
        <g>
          <path
            d="M 37.4 55.5 C 38.6 70.5 47.8 82.5 60 82.5 C 72.2 82.5 81.4 70.5 82.6 55.5 C 79.6 61.8 74 64.6 68.8 65.6 C 65.2 66.3 62.4 66.4 60 66.4 C 57.6 66.4 54.8 66.3 51.2 65.6 C 46 64.6 40.4 61.8 37.4 55.5 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 46 71.5 Q 60 78 74 71.5" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.65} />
          {moustache}
        </g>
      )

    // Thicker than 'full' and it rides higher up the cheeks, but still ends
    // at the jaw.
    case 'full3':
      return (
        <g>
          <path
            d="M 35.6 47.5 C 35.6 66 45.6 85.5 60 85.5 C 74.4 85.5 84.4 66 84.4 47.5 C 82.4 57.5 76.8 62.4 70.4 63.8 C 66.4 64.7 62.8 64.9 60 64.9 C 57.2 64.9 53.6 64.7 49.6 63.8 C 43.2 62.4 37.6 57.5 35.6 47.5 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 44 72 Q 60 80.5 76 72" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d="M 47.5 62.5 Q 60 68 72.5 62.5" stroke={inner} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.45} />
          {moustache}
        </g>
      )

    // Hangs well past the chin and over the neck, so it is the only style
    // whose outline extends beyond the head.
    case 'long':
      return (
        <g>
          <path
            d="M 36.6 50 C 36.6 66 44 80 50 88 C 53 94 56 98 60 98 C 64 98 67 94 70 88 C 76 80 83.4 66 83.4 50 C 81.4 58.6 76 63 69.4 64.4 C 65.4 65.2 62.6 65.4 60 65.4 C 57.4 65.4 54.6 65.2 50.6 64.4 C 44 63 38.6 58.6 36.6 50 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 46 72 Q 60 80 74 72" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d="M 54 86 Q 60 91 66 86" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.5} />
          {moustache}
        </g>
      )

    default:
      return null
  }
}

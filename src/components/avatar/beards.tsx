import { INK, STROKE, shade, type BeardId } from './palette'

/**
 * Facial hair, drawn to hug the jaw of the shared head path
 * (oval spanning x 35–85, y 23–81, centre 60/52).
 *
 * Beards render *under* <Face>, so the mouth always stays readable on top
 * of a full beard instead of being swallowed by it.
 */
export function Beard({ id, color }: { id: BeardId; color: string }) {
  if (!id) return null

  const fill = color
  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  /** Subtle inner shadow so a solid beard doesn't read as a flat sticker. */
  const inner = shade(color, 0.22)

  switch (id) {
    case 'moustache2':
      return (
        <g>
          <path
            d="M 60 65.6 C 55.6 62.2 50.4 62.4 48.4 64.8 C 46.8 66.8 48.6 69 51.6 68.6 C 55 68.2 57.8 67 60 65.6 C 62.2 67 65 68.2 68.4 68.6 C 71.4 69 73.2 66.8 71.6 64.8 C 69.6 62.4 64.4 62.2 60 65.6 Z"
            fill={fill}
            {...edge}
          />
        </g>
      )

    case 'chin':
      return (
        <path
          d="M 53.2 74.4 C 55 73.4 65 73.4 66.8 74.4 C 68.2 77.6 65.4 81.4 60 81.4 C 54.6 81.4 51.8 77.6 53.2 74.4 Z"
          fill={fill}
          {...edge}
        />
      )

    case 'goatee1':
      return (
        <g>
          {/* Chin strip plus a connecting moustache — the classic goatee ring. */}
          <path
            d="M 52.6 72.8 C 54.8 71.4 65.2 71.4 67.4 72.8 C 69 77.4 65.8 82.2 60 82.2 C 54.2 82.2 51 77.4 52.6 72.8 Z"
            fill={fill}
            {...edge}
          />
          <path
            d="M 60 65.8 C 56.2 62.8 51.6 63 49.8 65.2 C 48.4 67 50 68.9 52.6 68.5 C 55.6 68.1 58.1 67.05 60 65.8 C 61.9 67.05 64.4 68.1 67.4 68.5 C 70 68.9 71.6 67 70.2 65.2 C 68.4 63 63.8 62.8 60 65.8 Z"
            fill={fill}
            {...edge}
          />
        </g>
      )

    case 'full':
      return (
        <g>
          {/* Jawline beard: follows the head curve, opens around the mouth. */}
          <path
            d="M 37.4 55.5 C 38.6 70.5 47.8 82.5 60 82.5 C 72.2 82.5 81.4 70.5 82.6 55.5 C 79.6 61.8 74 64.6 68.8 65.6 C 65.2 66.3 62.4 66.4 60 66.4 C 57.6 66.4 54.8 66.3 51.2 65.6 C 46 64.6 40.4 61.8 37.4 55.5 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 46 71.5 Q 60 78 74 71.5" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.65} />
          <path
            d="M 60 65.4 C 56.2 62.4 51.6 62.6 49.8 64.8 C 48.4 66.6 50 68.5 52.6 68.1 C 55.6 67.7 58.1 66.65 60 65.4 C 61.9 66.65 64.4 67.7 67.4 68.1 C 70 68.5 71.6 66.6 70.2 64.8 C 68.4 62.6 63.8 62.4 60 65.4 Z"
            fill={fill}
            {...edge}
          />
        </g>
      )

    case 'full3':
      return (
        <g>
          {/* Thick: rides higher on the cheeks and hangs past the chin. */}
          <path
            d="M 35.6 47.5 C 35.6 66 45.6 85.5 60 85.5 C 74.4 85.5 84.4 66 84.4 47.5 C 82.4 57.5 76.8 62.4 70.4 63.8 C 66.4 64.7 62.8 64.9 60 64.9 C 57.2 64.9 53.6 64.7 49.6 63.8 C 43.2 62.4 37.6 57.5 35.6 47.5 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 44 72 Q 60 80.5 76 72" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d="M 47.5 62.5 Q 60 68 72.5 62.5" stroke={inner} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.45} />
          <path
            d="M 60 65.2 C 55.6 61.6 50 62 47.9 64.6 C 46.3 66.7 48.2 69 51.4 68.5 C 55 67.95 57.9 66.7 60 65.2 C 62.1 66.7 65 67.95 68.6 68.5 C 71.8 69 73.7 66.7 72.1 64.6 C 70 62 64.4 61.6 60 65.2 Z"
            fill={fill}
            {...edge}
          />
        </g>
      )

    default:
      return null
  }
}

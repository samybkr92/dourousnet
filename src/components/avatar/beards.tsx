import { INK, STROKE, shade, type BeardId } from './palette'

/**
 * Facial hair.
 *
 * The head is an oval spanning x 35-85, y 23-81, centred on 60/52. What matters
 * here is its LOWER arc: at y 62 it is roughly x 39-81, at y 72 about x 45-75,
 * closing to the chin at 81.
 *
 * Every beard used to be drawn across the full width of the head starting up
 * at y 47, so it covered both cheeks and read as a mask clamped over the lower
 * face rather than as hair on a jaw. They follow that lower arc now and stay
 * out of the cheeks — the top edge starts at y 58 and above, the sides stay
 * inside x 38-82, and the mouth keeps clear air around it.
 *
 * Beards render UNDER <Face>, so the mouth always stays legible on top.
 */
export function Beard({ id, color }: { id: BeardId; color: string }) {
  if (!id) return null

  const fill = color
  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const inner = shade(color, 0.24)

  /**
   * Shared moustache: sits above the lip, well clear of the nose.
   *
   * It used to run x 49.8-70.2 and stand 5.6 units tall — nearly the full
   * width of the mouth and thicker than the lip beneath it, so on every beard
   * that includes it the moustache was the first thing you saw. It is
   * x 52.4-67.6 and about 3.6 tall now: still legible at 40px, no longer the
   * subject of the face.
   */
  const moustache = (
    <path
      d="M 60 66.4 C 57.2 64.2 53.6 64.4 52.4 66 C 51.4 67.4 52.6 68.6 54.6 68.3 C 57 68 58.9 67.3 60 66.4 C 61.1 67.3 63 68 65.4 68.3 C 67.4 68.6 68.6 67.4 67.6 66 C 66.4 64.4 62.8 64.2 60 66.4 Z"
      fill={fill}
      {...edge}
    />
  )

  switch (id) {
    // Shadow along the jaw only. Changes nothing about the silhouette.
    case 'stubble':
      return (
        <path
          d="M 41.4 62 C 43.6 73 50.6 81 60 81 C 69.4 81 76.4 73 78.6 62 C 75.4 67.4 70.6 70 65.4 70.6 C 61.8 71 58.2 71 54.6 70.6 C 49.4 70 44.6 67.4 41.4 62 Z"
          fill={fill}
          opacity={0.45}
        />
      )

    // Moustache alone, with the ends turned up so it reads small. Narrowed to
    // match the shared one above: at x 47.4-72.6 it spanned wider than the
    // mouth and read as a costume piece.
    case 'moustache2':
      return (
        <path
          d="M 60 65.6 C 56.4 63.2 52.2 63.2 50.6 65 C 49.4 66.5 50.2 68.4 52.4 68.6 C 50.4 67.4 51.2 66 53 66 C 55.6 66 58 67 60 68.3 C 62 67 64.4 66 67 66 C 68.8 66 69.6 67.4 67.6 68.6 C 69.8 68.4 70.6 66.5 69.4 65 C 67.8 63.2 63.6 63.2 60 65.6 Z"
          fill={fill}
          {...edge}
        />
      )

    // A chin puff. Two stacked blobs read as a smudge over the mouth at avatar
    // size, so it is one shape now, starting below the lowest mouth (y 75.6).
    case 'chin':
      return (
        <path
          d="M 53.6 76 C 55.6 74.6 64.4 74.6 66.4 76 C 67.6 80 65 83.8 60 83.8 C 55 83.8 52.4 80 53.6 76 Z"
          fill={fill}
          {...edge}
        />
      )

    // A ring round the mouth: moustache, two narrow straps, chin. Cheeks bare.
    case 'goatee1':
      return (
        <g>
          <path
            d="M 52.4 64.6 C 51.4 71 53 77.6 56.4 81 C 58.4 82.6 61.6 82.6 63.6 81 C 67 77.6 68.6 71 67.6 64.6 C 67 69.6 65.4 74.4 63.4 76.8 C 61.8 78.4 58.2 78.4 56.6 76.8 C 54.6 74.4 53 69.6 52.4 64.6 Z"
            fill={fill}
            {...edge}
          />
          {moustache}
        </g>
      )

    // A jaw beard: follows the lower arc, tapering out of the cheeks by y 60.
    case 'full':
      return (
        <g>
          <path
            d="M 40 60 C 41.4 72 48.6 81.6 60 81.6 C 71.4 81.6 78.6 72 80 60 C 77.6 65 73.4 67.6 68.6 68.6 C 65.4 69.2 62.6 69.4 60 69.4 C 57.4 69.4 54.6 69.2 51.4 68.6 C 46.6 67.6 42.4 65 40 60 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 47.4 73 Q 60 79 72.6 73" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.6} />
          {moustache}
        </g>
      )

    // Thicker and a little higher, but still short of the cheekbones.
    case 'full3':
      return (
        <g>
          <path
            d="M 38.4 55.4 C 38.6 70 46.6 84 60 84 C 73.4 84 81.4 70 81.6 55.4 C 79.6 63.4 74.6 67 68.6 68 C 65.4 68.6 62.6 68.8 60 68.8 C 57.4 68.8 54.6 68.6 51.4 68 C 45.4 67 40.4 63.4 38.4 55.4 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 45.4 73.4 Q 60 80.6 74.6 73.4" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.55} />
          {moustache}
        </g>
      )

    // Hangs past the chin onto the neck — the only one that leaves the head.
    case 'long':
      return (
        <g>
          <path
            d="M 39.4 58 C 40 72 45.4 84 51 92 C 54 97 57 100 60 100 C 63 100 66 97 69 92 C 74.6 84 80 72 80.6 58 C 78 65 73.4 67.8 68.6 68.8 C 65.4 69.4 62.6 69.6 60 69.6 C 57.4 69.6 54.6 69.4 51.4 68.8 C 46.6 67.8 42 65 39.4 58 Z"
            fill={fill}
            {...edge}
          />
          <path d="M 47.4 74 Q 60 80.6 72.6 74" stroke={inner} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.5} />
          <path d="M 54.6 88 Q 60 92.6 65.4 88" stroke={inner} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.45} />
          {moustache}
        </g>
      )

    default:
      return null
  }
}

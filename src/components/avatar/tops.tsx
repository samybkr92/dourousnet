import { INK, STROKE, shade } from './palette'
import type { TopId } from './palette'

/**
 * What the character is wearing.
 *
 * The shoulders used to be one fixed path with a collar curve, identical for
 * everyone, so a character could change hair, face and colour but never their
 * clothes. Each top below replaces that block entirely.
 *
 * All of them are built on the same shoulder line — from (15.5, 120) up over
 * the neck at y 87.5 and down to (104.5, 120) — so the head, neck and hair
 * that falls over the shoulders keep sitting correctly whichever is chosen.
 * They differ at the neckline and in what is layered on top: a collar, a hood,
 * a zip, buttons, a placket.
 */

const SHOULDERS =
  'M 15.5 120 C 15.5 101.5 29.5 90.5 44 87.5 L 76 87.5 C 90.5 90.5 104.5 101.5 104.5 120 Z'

export function Top({ id, color }: { id: TopId; color: string }) {
  const edge = { stroke: INK, strokeWidth: STROKE, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
  const dark = shade(color, 0.22)
  const darker = shade(color, 0.38)

  const body = <path d={SHOULDERS} fill={color} {...edge} />

  switch (id) {
    // Round neck, nothing else. The plain baseline.
    case 'tee':
      return (
        <g>
          {body}
          <path d="M 47.5 88.4 Q 60 99.5 72.5 88.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        </g>
      )

    // Sleeves and a wider ribbed neck; the seams are what read at small size.
    case 'sweater':
      return (
        <g>
          {body}
          <path d="M 45 89.4 Q 60 102 75 89.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
          <path d="M 44.5 90 C 40 99 37.5 109 37 120" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <path d="M 75.5 90 C 80 99 82.5 109 83 120" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </g>
      )

    // A hood bunched behind the neck, plus the drawstrings and pocket seam.
    case 'hoodie':
      return (
        <g>
          {/* The hood sits behind the shoulders, so it is drawn first. */}
          <path
            d="M 40 92 C 34 100 32 110 33 120 L 87 120 C 88 110 86 100 80 92 C 74 86 46 86 40 92 Z"
            fill={darker}
            {...edge}
          />
          {body}
          <path
            d="M 46 87.8 C 44 95 48 103 53 107 L 60 100 L 67 107 C 72 103 76 95 74 87.8 C 66 92 54 92 46 87.8 Z"
            fill={darker}
            {...edge}
          />
          <path d="M 55 104 L 56.5 114" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M 65 104 L 63.5 114" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={56.8} cy={115.4} r={2.2} fill={INK} />
          <circle cx={63.2} cy={115.4} r={2.2} fill={INK} />
        </g>
      )

    // Collar and a buttoned placket down the middle.
    case 'shirt':
      return (
        <g>
          {body}
          {/* The opening, showing what is worn underneath. */}
          <path d="M 51.5 88 L 60 102 L 68.5 88 Z" fill={shade(color, 0.5)} {...edge} />
          {/* Two collar flaps folding down towards the placket. */}
          <path d="M 45 88 L 60 102 L 51.5 88 Z" fill={dark} {...edge} />
          <path d="M 75 88 L 60 102 L 68.5 88 Z" fill={dark} {...edge} />
          {/* Placket and buttons. */}
          <path d="M 60 102 L 60 120" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={60} cy={108} r={1.8} fill={INK} />
          <circle cx={60} cy={115.5} r={1.8} fill={INK} />
        </g>
      )

    // Short placket with two buttons and a soft collar.
    case 'polo':
      return (
        <g>
          {body}
          <path d="M 51 88 L 60 97 L 69 88 L 73 90.4 L 60 103 L 47 90.4 Z" fill={dark} {...edge} />
          <path d="M 60 97 L 60 110" stroke={dark} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={60} cy={101.5} r={1.7} fill={INK} />
          <circle cx={60} cy={107.5} r={1.7} fill={INK} />
        </g>
      )

    // Open jacket over a lighter tee, with a zip pull.
    case 'jacket':
      return (
        <g>
          {/* A lighter layer underneath, visible down the open front. */}
          <path d={SHOULDERS} fill={shade(color, 0.55)} {...edge} />
          {/* Two symmetric panels, left open over the centre. */}
          <path d="M 44 87.6 C 34 91.4 21.6 102 15.5 120 L 54 120 L 54 97 Z" fill={color} {...edge} />
          <path d="M 76 87.6 C 86 91.4 98.4 102 104.5 120 L 66 120 L 66 97 Z" fill={color} {...edge} />
          {/* The front edges, and the zip pull sitting between them. */}
          <path d="M 54 97 L 54 120 M 66 97 L 66 120" stroke={dark} strokeWidth={2.4} strokeLinecap="round" />
          <path d="M 60 99 L 60 109" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
          <circle cx={60} cy={110.6} r={2.4} fill={INK} />
        </g>
      )

    // A traditional collarless tunic with an embroidered neck opening.
    case 'gandoura':
      return (
        <g>
          {body}
          <path d="M 52 88.6 C 51 96 54 103 60 106 C 66 103 69 96 68 88.6 C 65 91 55 91 52 88.6 Z" fill={shade(color, 0.1)} {...edge} />
          <path d="M 52 88.6 C 51 96 54 103 60 106 C 66 103 69 96 68 88.6" stroke={darker} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          {/* Stitching along the neck opening. An earlier version ran a
              vertical placket line crossed by a horizontal bar, which read as
              a crucifix - not something to put on anybody's character. */}
          <path d="M 54.5 95 L 51.5 93 M 56 100 L 53 98.4 M 65.5 95 L 68.5 93 M 64 100 L 67 98.4"
            stroke={darker} strokeWidth={1.8} strokeLinecap="round" />
        </g>
      )

    // Zip all the way up, so the neckline is high and straight.
    case 'track':
      return (
        <g>
          {body}
          <path d="M 46 87.5 C 44.6 92 44.6 96 46 100 L 74 100 C 75.4 96 75.4 92 74 87.5 Z" fill={darker} {...edge} />
          <path d="M 60 88 L 60 120" stroke={darker} strokeWidth={2.6} strokeLinecap="round" />
          <path d="M 38 92 C 36.6 102 36 111 36 120" stroke="#F3F1EA" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d="M 82 92 C 83.4 102 84 111 84 120" stroke="#F3F1EA" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
        </g>
      )

    // A folded collar standing up the neck. The fold line is what separates it
    // from a plain high neckline — without it this is just a tee drawn taller.
    case 'turtleneck':
      return (
        <g>
          {body}
          {/* The roll sits on the neck, between the jaw at y 81 and the
              shoulders at y 87.5. Drawn any higher it disappears behind the
              head and the garment reads as a tee with a thick collar. */}
          <path d="M 46.4 89 C 45.2 84 45.6 80.4 47.4 77.6 C 53 80.4 67 80.4 72.6 77.6 C 74.4 80.4 74.8 84 73.6 89 Z" fill={color} {...edge} />
          <path d="M 47.2 83.4 C 53.4 86 66.6 86 72.8 83.4" stroke={darker} strokeWidth={2.2} fill="none" strokeLinecap="round" />
          {/* Ribbing, so the collar reads as knitted rather than as a band. */}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M ${50.6 + i * 4.7} 80.2 L ${50.3 + i * 4.7} 84.6`} stroke={dark} strokeWidth={1.4} strokeLinecap="round" opacity={0.65} />
          ))}
        </g>
      )

    // The burnous: a wool cloak with a deep hood hanging at the back. The hood
    // is the whole silhouette, so it is drawn wide and sits behind everything.
    case 'burnous':
      return (
        <g>
          <path
            d="M 36 94 C 28 104 25.5 112 26 120 L 94 120 C 94.5 112 92 104 84 94 C 76 86 44 86 36 94 Z"
            fill={darker}
            {...edge}
          />
          {body}
          {/* The cloak's two front edges, meeting at a clasp. */}
          <path d="M 44 87.6 C 36 93 30 105 27.5 120 L 56 120 L 56 96 Z" fill={color} {...edge} />
          <path d="M 76 87.6 C 84 93 90 105 92.5 120 L 64 120 L 64 96 Z" fill={color} {...edge} />
          <path d="M 56 96 L 56 120 M 64 96 L 64 120" stroke={darker} strokeWidth={2.2} strokeLinecap="round" />
          {/* Woven trim down each edge, the detail that makes it a burnous. */}
          <path d="M 52 99 L 50 120 M 68 99 L 70 120" stroke={dark} strokeWidth={1.8} strokeLinecap="round" opacity={0.8} />
          <circle cx={60} cy={97.5} r={3} fill={dark} stroke={INK} strokeWidth={2.2} />
        </g>
      )

    default:
      return (
        <g>
          {body}
          <path d="M 47.5 88.4 Q 60 99.5 72.5 88.4" fill={dark} stroke={INK} strokeWidth={STROKE} strokeLinejoin="round" />
        </g>
      )
  }
}

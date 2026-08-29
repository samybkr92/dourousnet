import { INK, STROKE, shade } from './palette'
import type { Gender } from './palette'

/**
 * Hair, headwear and hijab.
 *
 * Layers, back to front:
 *   back        - behind the head and body (volume, long fall)
 *   overShoulder- in front of the shirt, so long hair is actually visible
 *   front       - the hairline, over the forehead
 *
 * Design rule: at 40-92px only the SILHOUETTE reads. Interior shading is a
 * bonus at large sizes, never the thing that distinguishes two styles. Every
 * style below therefore differs at its outer edge - height, corners, or
 * protrusions - not just its texture.
 *
 * `usesHat` marks the covered styles (turban / hijab / beanie), which take the
 * hat colour instead of the hair colour.
 */

export type HairPart = (c: string, dark: string) => JSX.Element

export type HairStyle = {
  id: string
  label: string
  usesHat?: boolean
  back?: HairPart
  overShoulder?: HairPart
  front: HairPart
}

const edge = {
  stroke: INK,
  strokeWidth: STROKE,
  strokeLinejoin: 'round' as const,
  strokeLinecap: 'round' as const,
}

/** Highlight sweep; decorative only, never load-bearing for recognition. */
function Shine({ d, dark, w = 2.4 }: { d: string; dark: string; w?: number }) {
  return <path d={d} stroke={dark} strokeWidth={w} fill="none" strokeLinecap="round" opacity={0.5} />
}

export const BOY_HAIR: HairStyle[] = [
  {
    id: 'short1',
    label: 'Short',
    // Baseline: clean rounded cap, top at y=19.
    front: (c, dark) => (
      <g>
        <path d="M 34.6 54 C 33.6 31 45.4 19 60 19 C 74.6 19 86.4 31 85.4 54 C 83.2 45 79.4 40 74 37.8 C 67.6 35.2 52.4 35.2 46 37.8 C 40.6 40 36.8 45 34.6 54 Z" fill={c} {...edge} />
        <Shine d="M 45 31 Q 54 25.5 63 25.2" dark={dark} />
      </g>
    ),
  },
  {
    id: 'short2',
    label: 'Textured',
    // Scalloped crown - five bumps break the outer edge.
    front: (c, dark) => (
      <g>
        <path
          d="M 34.6 54 C 33.8 40 36 30 40.6 23.6 C 42.6 27.4 45.6 27.2 46.6 22.6 C 49.4 17.8 53.6 15.6 58.2 16.4 C 57.4 20.8 60.4 22 62.6 18.2 C 67 15.4 72.2 16.8 75.8 20.8 C 74.4 24.6 76.8 26.2 79.4 23.2 C 83.4 28.6 86.2 40 85.4 54 C 83.2 45 79.4 40 74 37.8 C 67.6 35.2 52.4 35.2 46 37.8 C 40.6 40 36.8 45 34.6 54 Z"
          fill={c}
          {...edge}
        />
        <Shine d="M 45 32 Q 54 27 63 26.6" dark={dark} />
      </g>
    ),
  },
  {
    id: 'short3',
    label: 'Crop',
    // Low, wide, squared corners with a dead-straight fringe.
    front: (c, dark) => (
      <g>
        <path d="M 34.4 52 L 34.4 26 Q 34.4 21.4 39.4 21.4 L 80.6 21.4 Q 85.6 21.4 85.6 26 L 85.6 52 C 84.6 45.6 83 41.6 81 39.4 L 39 39.4 C 37 41.6 35.4 45.6 34.4 52 Z" fill={c} {...edge} />
        <Shine d="M 42 27.5 H 60" dark={dark} />
      </g>
    ),
  },
  {
    id: 'short4',
    label: 'Side swept',
    // Hard diagonal: tall quiff on the left falling away to the right.
    front: (c, dark) => (
      <g>
        <path
          d="M 34.6 54 C 33.4 34 40.6 20.6 51 15.4 C 60.6 10.6 74 13.4 80.4 21.6 C 84.4 26.8 86.2 39 85.4 54 C 83.4 45.2 79.6 40.4 74.4 38.2 C 70.8 36.6 65.4 42 57 43 C 49.6 43.8 44 40.6 40.4 43.4 C 37.8 45.6 35.8 48.8 34.6 54 Z"
          fill={c}
          {...edge}
        />
        <Shine d="M 48 24 Q 60 17.5 73 21" dark={dark} />
      </g>
    ),
  },
  {
    id: 'short5',
    label: 'Messy',
    // Spikes puncture the outline in several directions.
    front: (c, dark) => (
      <g>
        <path
          d="M 34.2 55 C 31.8 42 33 32 36.4 26 L 33.6 17.6 L 42.4 22.8 L 43.6 13.4 L 50.6 20.6 L 55.4 10.6 L 60.4 19.6 L 67.2 11.4 L 69.4 21 L 78 14.6 L 78.6 24.4 L 86.2 21.6 L 84.4 29.4 C 86.6 35.6 86.8 45 85.8 55 C 83.4 45.6 79.4 40.2 74 38 C 67.6 35.4 52.4 35.4 46 38 C 40.6 40.2 36.6 45.6 34.2 55 Z"
          fill={c}
          {...edge}
        />
        <Shine d="M 46 33 Q 55 28 64 28" dark={dark} />
      </g>
    ),
  },
  {
    id: 'pomp',
    label: 'Pompadour',
    // Tall front volume rising well above the skull.
    front: (c, dark) => (
      <g>
        <path
          d="M 35.4 54 C 33.4 38 34.6 24 42 15.6 C 50 6.4 68 5.2 77.4 13.6 C 84.6 20 86.6 37 85 54 C 83 45 79.4 40.2 74.2 38 C 67.6 35.4 52.4 35.4 45.8 38 C 40.6 40.2 37.2 45 35.4 54 Z"
          fill={c}
          {...edge}
        />
        <Shine d="M 46 22 Q 58 11.5 73 16" dark={dark} w={2.8} />
      </g>
    ),
  },
  {
    id: 'flatTop',
    label: 'Flat top',
    // Rigid box: dead-flat top, sharp square corners.
    front: (c, dark) => (
      <g>
        <path d="M 34.6 53 L 34.6 19.4 L 85.4 19.4 L 85.4 53 C 84 45 81.4 40.4 78.4 38.4 L 41.6 38.4 C 38.6 40.4 36 45 34.6 53 Z" fill={c} {...edge} />
        <Shine d="M 41 25 H 61" dark={dark} />
      </g>
    ),
  },
  {
    id: 'shaved2',
    label: 'Buzz',
    // Deliberately the smallest silhouette - skin-tight to the skull.
    front: (c, dark) => (
      <g>
        <path d="M 36.6 48 C 36.4 33.6 46.6 24.4 60 24.4 C 73.4 24.4 83.6 33.6 83.4 48 C 82.2 40.6 79.4 36.8 74.8 35.4 C 68.8 33.6 51.2 33.6 45.2 35.4 C 40.6 36.8 37.8 40.6 36.6 48 Z" fill={c} {...edge} />
        <g opacity={0.45} stroke={dark} strokeWidth={1.3} strokeLinecap="round">
          <path d="M 45 32 l 1.8 -2.4" /><path d="M 53 29 l 1.8 -2.4" />
          <path d="M 61 28.2 l 1.8 -2.4" /><path d="M 69 30.4 l 1.8 -2.4" />
        </g>
      </g>
    ),
  },
  {
    id: 'dreads1',
    label: 'Dreads',
    // Long strands well outside the head outline on both sides.
    back: (c) => (
      <g fill={c} {...edge}>
        <rect x={26.5} y={40} width={8} height={42} rx={4} />
        <rect x={85.5} y={40} width={8} height={42} rx={4} />
        <rect x={34.5} y={48} width={7.6} height={34} rx={3.8} />
        <rect x={77.9} y={48} width={7.6} height={34} rx={3.8} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.6 54 C 33.6 31 45.4 19 60 19 C 74.6 19 86.4 31 85.4 54 C 83.2 45 79.4 40 74 37.8 C 67.6 35.2 52.4 35.2 46 37.8 C 40.6 40 36.8 45 34.6 54 Z" fill={c} {...edge} />
        <g fill={c} {...edge}>
          <rect x={36.5} y={12} width={7} height={17} rx={3.5} transform="rotate(-20 40 20.5)" />
          <rect x={47.5} y={7} width={7} height={17} rx={3.5} transform="rotate(-8 51 15.5)" />
          <rect x={59} y={6} width={7} height={17} rx={3.5} transform="rotate(5 62.5 14.5)" />
          <rect x={70} y={10.5} width={7} height={17} rx={3.5} transform="rotate(17 73.5 19)" />
        </g>
        <Shine d="M 46 33 Q 55 28.5 64 28.2" dark={dark} />
      </g>
    ),
  },
  {
    id: 'cornrows',
    label: 'Cornrows',
    // Tight to the skull, with a gathered puff behind the neck.
    back: (c) => <path d="M 42 56 Q 40 78 52 84 L 68 84 Q 80 78 78 56 Z" fill={c} {...edge} />,
    front: (c, dark) => (
      <g>
        <path d="M 36 50 C 35.4 32 46 21.6 60 21.6 C 74 21.6 84.6 32 84 50 C 82.6 41.6 79.6 37.4 74.8 35.6 C 68.6 33.4 51.4 33.4 45.2 35.6 C 40.4 37.4 37.4 41.6 36 50 Z" fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.3} fill="none" strokeLinecap="round" opacity={0.85}>
          <path d="M 42.6 36.4 Q 44.6 27 51.4 22.6" />
          <path d="M 50.6 34.6 Q 51.8 25.6 56.4 21.6" />
          <path d="M 60 34.2 V 21.2" />
          <path d="M 69.4 34.6 Q 68.2 25.6 63.6 21.6" />
          <path d="M 77.4 36.4 Q 75.4 27 68.6 22.6" />
        </g>
      </g>
    ),
  },
  {
    id: 'shaved1',
    label: 'Fade',
    // Volume up top, sides tapering visibly to nothing at the temples.
    front: (c, dark) => (
      <g>
        <path d="M 39.4 46 C 38.6 28.4 48 18.4 60 18.4 C 72 18.4 81.4 28.4 80.6 46 C 79.2 38 76.6 34.4 72.6 33 C 66.8 31 53.2 31 47.4 33 C 43.4 34.4 40.8 38 39.4 46 Z" fill={c} {...edge} />
        {/* Faded sides: soft, unoutlined so they read as stubble, not hair. */}
        <path d="M 39.6 43 Q 36.4 50 35.8 56" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
        <path d="M 80.4 43 Q 83.6 50 84.2 56" stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
        <Shine d="M 48 27 Q 56 22 65 22.4" dark={dark} />
      </g>
    ),
  },
  {
    id: 'curlyBoy',
    label: 'Curly',
    // Rounded clusters break the outline; distinct from the flat-topped cuts.
    front: (c, dark) => (
      <g>
        <path
          d="M 34 52 C 31.6 36 35.4 24.6 42 19.4 C 46.4 15.8 53 14 60 14 C 67 14 73.6 15.8 78 19.4 C 84.6 24.6 88.4 36 86 52 C 83.6 43 79.4 39.4 74 37.4 C 67.6 35 52.4 35 46 37.4 C 40.6 39.4 36.4 43 34 52 Z"
          fill={c} {...edge} />
        <g fill={c} {...edge}>
          <circle cx={41} cy={26} r={7.4} /><circle cx={52} cy={19.6} r={8} />
          <circle cx={64} cy={18.6} r={8.2} /><circle cx={75} cy={24} r={7.6} />
          <circle cx={82} cy={34} r={6.6} /><circle cx={37} cy={36} r={6.4} />
        </g>
        <Shine d="M 47 24 Q 56 19 65 20" dark={dark} />
      </g>
    ),
  },
  {
    id: 'manBun',
    label: 'Top knot',
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={11.6} r={11} fill={c} {...edge} />
        <Shine d="M 54 7.6 Q 60 4.4 66 7.6" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        {/* Swept up into the knot, so the sides read tighter than the crown. */}
        <path d="M 36 50 C 35 30 46 20.4 60 20.4 C 74 20.4 85 30 84 50 C 82.4 41.6 79.2 37.4 74.4 35.6 C 68.4 33.4 51.6 33.4 45.6 35.6 C 40.8 37.4 37.6 41.6 36 50 Z" fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.7}>
          <path d="M 44 35 Q 48 26 57 22" /><path d="M 60 34 Q 60 26 60 21.4" /><path d="M 76 35 Q 72 26 63 22" />
        </g>
      </g>
    ),
  },
  {
    id: 'longBoy',
    label: 'Shoulder',
    overShoulder: (c, dark) => (
      <g>
        <path d="M 34.6 50 C 31.6 66 32 78 34 88 L 45.6 88 C 43.4 78 42.8 66 44 56 Z" fill={c} {...edge} />
        <path d="M 85.4 50 C 88.4 66 88 78 86 88 L 74.4 88 C 76.6 78 77.2 66 76 56 Z" fill={c} {...edge} />
        <Shine d="M 37.6 60 Q 36.8 74 38.4 84" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.2 54 C 33 30.6 45.4 18.6 60 18.6 C 74.6 18.6 87 30.6 85.8 54 C 83.6 45 79.6 40 74.2 37.8 C 67.6 35.2 52.4 35.2 45.8 37.8 C 40.4 40 36.4 45 34.2 54 Z" fill={c} {...edge} />
        <Shine d="M 45 30 Q 55 24 65 25" dark={dark} />
      </g>
    ),
  },
  {
    id: 'mohawk',
    label: 'Fauxhawk',
    // A raised centre strip with shaved flanks: the narrowest crown here.
    front: (c, dark) => (
      <g>
        <path d="M 48 46 C 47 26 52.6 10.6 60 10.6 C 67.4 10.6 73 26 72 46 C 70 38 66.6 34.6 60 34.6 C 53.4 34.6 50 38 48 46 Z" fill={c} {...edge} />
        <path d="M 46.6 42 Q 40 48 38.4 56" stroke={c} strokeWidth={5.5} fill="none" strokeLinecap="round" opacity={0.45} />
        <path d="M 73.4 42 Q 80 48 81.6 56" stroke={c} strokeWidth={5.5} fill="none" strokeLinecap="round" opacity={0.45} />
        <Shine d="M 56 20 Q 60 15 64 20" dark={dark} />
      </g>
    ),
  },
  {
    id: 'wavyBoy',
    label: 'Wavy',
    front: (c, dark) => (
      <g>
        <path
          d="M 33 55 C 31 40 32.6 28 38 21.6 C 40.6 25.6 44 25 45 20.4 C 49 14.6 57 12.6 63 15.4 C 61.6 19.6 64.6 21 67.4 17.6 C 74 15 81 19.4 84 26.6 C 86.6 33 87.4 44 86 55 C 83.6 46 79.6 40.4 74.2 38.2 C 67.6 35.6 52.4 35.6 45.8 38.2 C 40.4 40.4 35.4 46 33 55 Z"
          fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.6}>
          <path d="M 41 34 q 6 -7 12 -2 q 6 5 12 0 q 6 -5 12 2" />
          <path d="M 43 26 q 6 -6 11 -2 q 6 4 11 0 q 5 -4 10 2" />
        </g>
      </g>
    ),
  },
  {
    id: 'kufi',
    label: 'Kufi',
    usesHat: true,
    // Low rounded prayer cap, sitting on the crown rather than covering it.
    front: (c, dark) => (
      <g>
        <path d="M 36 32 C 36 19.4 46.6 11.6 60 11.6 C 73.4 11.6 84 19.4 84 32 Z" fill={c} {...edge} />
        <rect x={34.4} y={28.6} width={51.2} height={11} rx={5.5} fill={c} {...edge} />
        <g stroke={dark} strokeWidth={1.8} fill="none" strokeLinecap="round" opacity={0.7}>
          <path d="M 43 24 q 8.5 -7 17 -7 q 8.5 0 17 7" />
          <path d="M 46.6 17.6 q 7 -4.6 13.4 -4.6 q 7 0 13.4 4.6" />
        </g>
      </g>
    ),
  },
  {
    id: 'turban',
    label: 'Turban',
    usesHat: true,
    // Substantial wrapped volume - noticeably larger than the skull.
    front: (c, dark) => (
      <g>
        <path d="M 30.6 50 C 27.6 24 43 8.6 60 8.6 C 77 8.6 92.4 24 89.4 50 C 86.6 40 81.4 34.6 74.6 32.4 C 66.6 29.8 53.4 29.8 45.4 32.4 C 38.6 34.6 33.4 40 30.6 50 Z" fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.9}>
          <path d="M 32.6 40 C 42 27 56 20.6 72.6 23" />
          <path d="M 36 30 C 45 20 57 15.6 71.4 17.6" />
          <path d="M 42 21.6 C 50 14.6 59 11.6 68 12.4" />
        </g>
        {/* Tucked tail at the temple. */}
        <path d="M 87.4 41 q 6.6 4.4 4.4 12.4 q -4.4 -5.6 -7.8 -6.6 Z" fill={c} {...edge} />
      </g>
    ),
  },
]

export const GIRL_HAIR: HairStyle[] = [
  {
    id: 'long',
    label: 'Long',
    // Falls in FRONT of the shoulders so the length actually reads.
    overShoulder: (c, dark) => (
      <g>
        <path d="M 33.4 48 C 29.4 72 30.4 96 34 114 L 46.6 114 C 43 96 42.6 72 44 56 Z" fill={c} {...edge} />
        <path d="M 86.6 48 C 90.6 72 89.6 96 86 114 L 73.4 114 C 77 96 77.4 72 76 56 Z" fill={c} {...edge} />
        <Shine d="M 37 62 Q 36 86 38.5 104" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 33.8 56 C 32.4 30 45 17.6 60 17.6 C 75 17.6 87.6 30 86.2 56 C 84 46 79.8 40 74.2 37.6 C 67.6 34.8 52.4 34.8 45.8 37.6 C 40.2 40 36 46 33.8 56 Z" fill={c} {...edge} />
        <Shine d="M 44 31 Q 54 24.5 64 24.4" dark={dark} />
      </g>
    ),
  },
  {
    id: 'longBangs',
    label: 'Long + bangs',
    overShoulder: (c, dark) => (
      <g>
        <path d="M 33.4 48 C 29.4 72 30.4 96 34 114 L 46.6 114 C 43 96 42.6 72 44 56 Z" fill={c} {...edge} />
        <path d="M 86.6 48 C 90.6 72 89.6 96 86 114 L 73.4 114 C 77 96 77.4 72 76 56 Z" fill={c} {...edge} />
        <Shine d="M 37 62 Q 36 86 38.5 104" dark={dark} w={2} />
      </g>
    ),
    // Curtain fringe parted off-centre.
    front: (c, dark) => (
      <g>
        <path
          d="M 33.8 56 C 32.4 30 45 17.6 60 17.6 C 75 17.6 87.6 30 86.2 56 C 85.4 48 84 43 82 40 C 76 48.6 68 50 62.4 45.6 C 61 44.4 60.4 42.6 60.4 40 C 57.6 46.6 50 49.6 42 47 C 38.4 49.4 35.4 51 33.8 56 Z"
          fill={c}
          {...edge}
        />
        <Shine d="M 46 28 Q 56 22 66 23.6" dark={dark} />
      </g>
    ),
  },
  {
    id: 'mediumStraight',
    label: 'Straight',
    // Shoulder length with a hard horizontal cut.
    overShoulder: (c, dark) => (
      <g>
        <path d="M 34 48 C 31.4 66 31.6 80 33.4 92 L 47 92 C 44.6 80 43.6 66 44.4 54 Z" fill={c} {...edge} />
        <path d="M 86 48 C 88.6 66 88.4 80 86.6 92 L 73 92 C 75.4 80 76.4 66 75.6 54 Z" fill={c} {...edge} />
        <Shine d="M 37.5 60 Q 36.6 76 38 88" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.4 54 C 33.2 30.6 45.4 18.6 60 18.6 C 74.6 18.6 86.8 30.6 85.6 54 C 83.6 45 79.6 40 74.2 37.8 C 67.6 35.2 52.4 35.2 45.8 37.8 C 40.4 40 36.4 45 34.4 54 Z" fill={c} {...edge} />
        <Shine d="M 45 31 Q 54 25 63.5 24.8" dark={dark} />
      </g>
    ),
  },
  {
    id: 'mediumBangs',
    label: 'Bangs',
    overShoulder: (c, dark) => (
      <g>
        <path d="M 34 48 C 31.4 66 31.6 80 33.4 92 L 47 92 C 44.6 80 43.6 66 44.4 54 Z" fill={c} {...edge} />
        <path d="M 86 48 C 88.6 66 88.4 80 86.6 92 L 73 92 C 75.4 80 76.4 66 75.6 54 Z" fill={c} {...edge} />
      </g>
    ),
    // Full fringe sweeping low across the brow.
    front: (c, dark) => (
      <g>
        <path
          d="M 34.4 54 C 33.2 30.6 45.4 18.6 60 18.6 C 74.6 18.6 86.8 30.6 85.6 54 C 85 48.4 83.6 44.4 81.6 41.8 C 74 49.4 64 51 54 48.4 C 47 46.6 41.4 47.4 37.4 49.6 C 36 50.6 35.2 52 34.4 54 Z"
          fill={c}
          {...edge}
        />
        <Shine d="M 46 28.5 Q 56 23 66 24" dark={dark} />
      </g>
    ),
  },
  {
    id: 'medium3',
    label: 'Layered',
    // Notched, stepped ends instead of a clean edge.
    overShoulder: (c, dark) => (
      <g>
        <path d="M 33.6 48 C 30.6 68 31.4 84 33.6 98 L 39 88 L 43.4 98 L 47.6 86 C 45 76 44 64 44.6 54 Z" fill={c} {...edge} />
        <path d="M 86.4 48 C 89.4 68 88.6 84 86.4 98 L 81 88 L 76.6 98 L 72.4 86 C 75 76 76 64 75.4 54 Z" fill={c} {...edge} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.2 55 C 33 31 45.4 18.6 60 18.6 C 74.6 18.6 87 31 85.8 55 C 83.6 46 80 40.6 75 38.4 C 69 43.6 60 45 52 42.4 C 45.4 40.2 40.6 43 37.6 46.6 C 36 48.6 35 51.4 34.2 55 Z" fill={c} {...edge} />
        <Shine d="M 45 30 Q 55 24.4 65 25" dark={dark} />
      </g>
    ),
  },
  {
    id: 'bun',
    label: 'Bun',
    // Large top knot clearing the skull.
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={12} r={13} fill={c} {...edge} />
        <Shine d="M 53 7 Q 60 3.5 67 7" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.8 53 C 34 31 45.8 19.6 60 19.6 C 74.2 19.6 86 31 85.2 53 C 83.4 44.6 80 40.2 74.8 38.2 C 68.4 35.6 51.6 35.6 45.2 38.2 C 40 40.2 36.6 44.6 34.8 53 Z" fill={c} {...edge} />
        <path d="M 46 28 Q 60 21.6 74 28" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />
      </g>
    ),
  },
  {
    id: 'buns',
    label: 'Two buns',
    // Twin knots breaking the outline on both sides.
    back: (c) => (
      <g fill={c} {...edge}>
        <circle cx={30} cy={22} r={12} />
        <circle cx={90} cy={22} r={12} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.8 53 C 34 31 45.8 19.6 60 19.6 C 74.2 19.6 86 31 85.2 53 C 83.4 44.6 80 40.2 74.8 38.2 C 68.4 35.6 51.6 35.6 45.2 38.2 C 40 40.2 36.6 44.6 34.8 53 Z" fill={c} {...edge} />
        <Shine d="M 47 30 Q 55.5 25 64 25" dark={dark} />
      </g>
    ),
  },
  {
    id: 'bangs',
    label: 'Blunt',
    // Geometric bob: straight vertical sides, hard flat cut at the jaw.
    back: (c) => <path d="M 33.4 46 L 33.4 78 Q 33.4 82 37.4 82 L 82.6 82 Q 86.6 82 86.6 78 L 86.6 46 Z" fill={c} {...edge} />,
    front: (c, dark) => (
      <g>
        <path d="M 33.4 50 C 32.6 28.6 45 17 60 17 C 75 17 87.4 28.6 86.6 50 L 86.6 42.4 Q 60 37.6 33.4 42.4 Z" fill={c} {...edge} />
        <Shine d="M 45 27 Q 55 21.6 65 22" dark={dark} />
      </g>
    ),
  },
  {
    id: 'longAfro',
    label: 'Afro',
    // Big halo, far outside the head - the largest silhouette in the set.
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={40} r={39} fill={c} {...edge} />
        <Shine d="M 34 30 Q 44 14 62 10" dark={dark} w={3} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 22 46 C 18 20 36 2.6 60 2.6 C 84 2.6 102 20 98 46 C 92 33 84 30 74 32 C 66 33.6 54 33.6 46 32 C 36 30 28 33 22 46 Z" fill={c} {...edge} />
        <g opacity={0.4} stroke={dark} strokeWidth={2} fill="none" strokeLinecap="round">
          <path d="M 34 26 q 5 -8 12 -11" /><path d="M 54 12 q 6 -3 12 -2" /><path d="M 78 20 q 6 4 9 10" />
        </g>
      </g>
    ),
  },
  {
    id: 'twists',
    label: 'Twists',
    // Distinct hanging strands rather than a solid mass.
    back: (c) => (
      <g fill={c} {...edge}>
        <rect x={25} y={44} width={8.6} height={44} rx={4.3} />
        <rect x={86.4} y={44} width={8.6} height={44} rx={4.3} />
        <rect x={33.6} y={52} width={8} height={38} rx={4} />
        <rect x={78.4} y={52} width={8} height={38} rx={4} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.8 53 C 34 31 45.8 19.6 60 19.6 C 74.2 19.6 86 31 85.2 53 C 83.4 44.6 80 40.2 74.8 38.2 C 68.4 35.6 51.6 35.6 45.2 38.2 C 40 40.2 36.6 44.6 34.8 53 Z" fill={c} {...edge} />
        <g opacity={0.7} stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round">
          <path d="M 44 37.6 Q 46 27 52.6 21.8" /><path d="M 60 36 V 20.4" /><path d="M 76 37.6 Q 74 27 67.4 21.8" />
        </g>
      </g>
    ),
  },
  {
    id: 'ponytail',
    label: 'Ponytail',
    // Gathered high, with the tail swinging clear of the silhouette.
    back: (c, dark) => (
      <g>
        <path d="M 78 22 C 92 26 96 44 90 62 C 87 71 82 76 78 78 C 84 68 86 54 82 42 C 80 34 79 27 78 22 Z" fill={c} {...edge} />
        <Shine d="M 84 32 Q 88 46 85 58" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.8 52 C 34 30 45.8 18.6 60 18.6 C 74.2 18.6 86 30 85.2 52 C 83.4 44 80 39.6 74.8 37.6 C 68.4 35 51.6 35 45.2 37.6 C 40 39.6 36.6 44 34.8 52 Z" fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.65}>
          <path d="M 42 36 Q 52 24 72 22" /><path d="M 46 40 Q 56 29 74 27" />
        </g>
      </g>
    ),
  },
  {
    id: 'braids',
    label: 'Braids',
    // Two plaits with visible segments — reads differently from Twists.
    overShoulder: (c, dark) => (
      <g fill={c} {...edge}>
        <path d="M 33 50 q -5 12 -1 22 q 5 10 1 20 q -4 9 1 16 l 11 0 q -5 -8 -1 -16 q 5 -10 1 -20 q -4 -10 1 -20 Z" />
        <path d="M 87 50 q 5 12 1 22 q -5 10 -1 20 q 4 9 -1 16 l -11 0 q 5 -8 1 -16 q -5 -10 -1 -20 q 4 -10 -1 -20 Z" />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.4 54 C 33.2 30.6 45.4 18.6 60 18.6 C 74.6 18.6 86.8 30.6 85.6 54 C 83.6 45 79.6 40 74.2 37.8 C 67.6 35.2 52.4 35.2 45.8 37.8 C 40.4 40 36.4 45 34.4 54 Z" fill={c} {...edge} />
        <path d="M 60 34 V 19" stroke={dark} strokeWidth={2.4} strokeLinecap="round" opacity={0.65} />
      </g>
    ),
  },
  {
    id: 'curlyGirl',
    label: 'Curls',
    back: (c) => (
      <g fill={c} {...edge}>
        <circle cx={31} cy={48} r={12} /><circle cx={89} cy={48} r={12} />
        <circle cx={35} cy={66} r={10.6} /><circle cx={85} cy={66} r={10.6} />
        <circle cx={44} cy={78} r={9} /><circle cx={76} cy={78} r={9} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 32.6 52 C 30 32 42 17.4 60 17.4 C 78 17.4 90 32 87.4 52 C 84.6 43 80 39 74.4 37.2 C 67.6 35 52.4 35 45.6 37.2 C 40 39 35.4 43 32.6 52 Z" fill={c} {...edge} />
        <g fill={c} {...edge}>
          <circle cx={40} cy={25} r={7.6} /><circle cx={52} cy={18.6} r={8} />
          <circle cx={68} cy={18.6} r={8} /><circle cx={80} cy={25} r={7.6} />
        </g>
        <Shine d="M 46 24 Q 56 18.6 66 19.6" dark={dark} />
      </g>
    ),
  },
  {
    id: 'pixie',
    label: 'Pixie',
    // Cropped close with a swept fringe — the smallest girl silhouette.
    front: (c, dark) => (
      <g>
        <path d="M 35.6 50 C 34.6 30 46 19.6 60 19.6 C 74 19.6 85.4 30 84.4 50 C 83 42 80.4 38 76.6 36.2 C 72 41.6 63 43 55 40.6 C 48.6 38.6 43.6 39.6 40 42.6 C 38 44.4 36.6 46.8 35.6 50 Z" fill={c} {...edge} />
        <Shine d="M 46 27 Q 56 21.6 66 23" dark={dark} />
      </g>
    ),
  },
  {
    id: 'halfUp',
    label: 'Half-up',
    back: (c, dark) => (
      <g>
        <circle cx={60} cy={16} r={9.6} fill={c} {...edge} />
        <path d="M 36 48 C 33 64 33.6 76 36 86 L 84 86 C 86.4 76 87 64 84 48 Z" fill={c} {...edge} />
        <Shine d="M 40 58 Q 39 72 41 82" dark={dark} w={2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path d="M 34.8 52 C 34 30 45.8 19.6 60 19.6 C 74.2 19.6 86 30 85.2 52 C 83.4 44 80 39.6 74.8 37.6 C 68.4 35 51.6 35 45.2 37.6 C 40 39.6 36.6 44 34.8 52 Z" fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" opacity={0.6}>
          <path d="M 44 34 Q 50 24 60 21" /><path d="M 76 34 Q 70 24 60 21" />
        </g>
      </g>
    ),
  },
  {
    id: 'hijabWrap',
    label: 'Hijab wrap',
    usesHat: true,
    // Turban-style wrap: no shoulder drape, folds crossing at the crown.
    front: (c, dark) => (
      <g>
        <path
          d="M 29.6 56 C 27 28 42 12.6 60 12.6 C 78 12.6 93 28 90.4 56 C 89.4 66 87 74 84 80 C 86 68 85.6 56 83 47.6 C 78.6 60.6 72 67 60 67 C 48 67 41.4 60.6 37 47.6 C 34.4 56 34 68 36 80 C 33 74 30.6 66 29.6 56 Z"
          fill={c} {...edge} />
        <g stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.75}>
          <path d="M 33.6 44 C 42 28 58 20 76 24" />
          <path d="M 36.6 33 C 46 22 60 17 74 20" />
          <path d="M 43 23.6 C 51 16.6 60 14 70 15.6" />
        </g>
        {/* Folded tuck at the temple, which the draped hijab does not have. */}
        <path d="M 84 40 q 8 6 5 15 q -5 -7 -9 -8 Z" fill={c} {...edge} />
      </g>
    ),
  },
  {
    id: 'hijab',
    label: 'Hijab',
    usesHat: true,
    // Draped style: the scarf follows the jaw, tucks under the chin, and falls
    // over the shoulders. The previous version cut straight across and left the
    // chin bare, which read as a hood rather than a hijab.
    overShoulder: (c, dark) => (
      <g>
        <path
          d="M 27 56 C 23.4 80 26.6 102 32.4 114 L 87.6 114 C 93.4 102 96.6 80 93 56 C 90.6 72 84 82 74 86 C 68 88.4 52 88.4 46 86 C 36 82 29.4 72 27 56 Z"
          fill={c} {...edge} />
        {/* Chin drape: the fold that passes under the jaw. */}
        <path d="M 40 62 C 44 76 52 82 60 82 C 68 82 76 76 80 62 C 74 72 66 76 60 76 C 54 76 46 72 40 62 Z"
          fill={shade(c, 0.4)} {...edge} />
        <Shine d="M 33.6 74 Q 32.6 94 35.6 108" dark={dark} w={2.2} />
      </g>
    ),
    front: (c, dark) => (
      <g>
        <path
          d="M 28.4 58 C 26 28 41.4 11.6 60 11.6 C 78.6 11.6 94 28 91.6 58 C 90.6 68 88.4 75 85.4 80 C 87 68 86.4 55 83.4 46.6 C 78.6 60.6 71.4 67.4 60 67.4 C 48.6 67.4 41.4 60.6 36.6 46.6 C 33.6 55 33 68 34.6 80 C 31.6 75 29.4 68 28.4 58 Z"
          fill={c} {...edge} />
        {/* Softer crown fold, and a brow line so the face opening reads as cloth. */}
        <path d="M 37 34 C 45 21.6 56 16.6 70 18" stroke={dark} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d="M 40.6 44 C 47 35 54 31.6 60 31.6 C 66 31.6 73 35 79.4 44" stroke={dark} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.4} />
      </g>
    ),
  },
  {
    id: 'hatBeanie',
    label: 'Beanie',
    usesHat: true,
    back: (c) => <path d="M 35.6 52 C 33.6 66 34.4 76 36.6 83 L 48 83 C 45.4 74 45 64 45.6 56 L 74.4 56 C 75 64 74.6 74 72 83 L 83.4 83 C 85.6 76 86.4 66 84.4 52 Z" fill={shade(c, 0.55)} {...edge} />,
    front: (c, dark) => (
      <g>
        <path d="M 34 43 C 34 25.6 45.6 14.4 60 14.4 C 74.4 14.4 86 25.6 86 43 Z" fill={c} {...edge} />
        <rect x={32.4} y={40} width={55.2} height={11} rx={5.5} fill={c} {...edge} />
        <path d="M 43.6 27.6 C 50 20.6 58 17.6 66.4 18.4" stroke={dark} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.6} />
        <circle cx={60} cy={9.6} r={7} fill={c} {...edge} />
      </g>
    ),
  },
]

export function hairSet(gender: Gender): HairStyle[] {
  return gender === 'girl' ? GIRL_HAIR : BOY_HAIR
}

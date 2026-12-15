import type { TreePart } from '../domain/types'

interface TreePictureProps {
  /** Vyznačená část stromu; ostatní části jsou šedé. Bez hodnoty je celý strom barevný. */
  readonly highlightedPart?: TreePart
  readonly className?: string
}

const PART_COLORS: Readonly<Record<TreePart, string>> = {
  roots: '#A0622E',
  trunk: '#8A5A33',
  crown: '#5BC46A',
  branches: '#7A4A26',
  leaves: '#2E9E4F',
  fruit: '#E8365D',
}

const MUTED_COLOR = '#CBC5DC'

/** Středy shluků listů; mezi nimi jsou záměrně mezery, aby bylo vidět větve. */
const LEAF_CLUSTERS: ReadonlyArray<{ readonly x: number; readonly y: number; readonly r: number }> = [
  { x: 27, y: 38, r: 8 },
  { x: 40, y: 18, r: 8 },
  { x: 62, y: 17, r: 8 },
  { x: 74, y: 38, r: 8 },
  { x: 50, y: 6, r: 6 },
  { x: 50, y: 33, r: 6 },
]

const APPLES: ReadonlyArray<{ readonly x: number; readonly y: number }> = [
  { x: 33, y: 28 },
  { x: 67, y: 28 },
  { x: 50, y: 46 },
  { x: 24, y: 48 },
  { x: 77, y: 49 },
]

/**
 * Listnatý strom (jabloň) se všemi částmi: kořeny, kmen, koruna, větve, listy, plody.
 * Vyznačená část je barevná a svítí, ostatní šedé. Koruna se od listů liší tím, že svítí
 * jako celá plocha s přerušovaným obrysem, kdežto listy jsou jen jednotlivé shluky.
 */
export function TreePicture({ highlightedPart, className }: TreePictureProps) {
  const isColored = (part: TreePart) => highlightedPart === undefined || highlightedPart === part
  const colorOf = (part: TreePart) => (isColored(part) ? PART_COLORS[part] : MUTED_COLOR)
  const glowOf = (part: TreePart) =>
    highlightedPart === part ? { filter: 'drop-shadow(0 0 2.5px #FFC83D) drop-shadow(0 0 2.5px #FFC83D)' } : undefined

  const crownHighlighted = highlightedPart === 'crown'
  // Plocha koruny je vždy jemně vybarvená, aby byl vidět její tvar; při vyznačení koruny výraznější.
  const crownFill = crownHighlighted ? '#8FDB9A' : isColored('crown') ? '#DDF3DF' : '#EEEBF4'

  return (
    <svg viewBox="0 0 100 120" className={className} aria-hidden="true">
      <rect x="0" y="84" width="100" height="36" rx="6" fill="#F6E7D6" />
      <path d="M4 84 H96" stroke="#C9A27E" strokeWidth="2" strokeLinecap="round" />

      <g style={glowOf('roots')} stroke={colorOf('roots')} strokeLinecap="round" fill="none">
        <path d="M50 84 L50 104" strokeWidth="5" />
        <path d="M50 92 L34 102 M50 92 L67 101 M50 100 L40 113 M50 101 L62 112" strokeWidth="3.2" />
      </g>

      <g style={glowOf('trunk')}>
        <path d="M44 84 L46 52 L54 52 L56 84 Z" fill={colorOf('trunk')} />
      </g>

      <g style={glowOf('crown')}>
        <path
          d="M50 2 C66 -2 84 8 84 26 C95 34 92 54 76 58 C66 66 34 66 24 58 C8 54 5 34 16 26 C16 8 34 -2 50 2 Z"
          fill={crownFill}
          stroke={crownHighlighted ? '#2E9E4F' : 'none'}
          strokeWidth={crownHighlighted ? 3 : 0}
          strokeDasharray="5 3.5"
          strokeLinejoin="round"
        />
      </g>

      <g style={glowOf('branches')} stroke={colorOf('branches')} strokeLinecap="round" fill="none">
        <path d="M50 56 L50 14" strokeWidth="3.5" />
        <path d="M50 54 L28 36 M50 54 L73 36" strokeWidth="3.5" />
        <path d="M50 40 L40 20 M50 40 L62 19" strokeWidth="3" />
      </g>

      <g style={glowOf('leaves')} fill={colorOf('leaves')}>
        {LEAF_CLUSTERS.map((c) => (
          <circle key={`${c.x}-${c.y}`} cx={c.x} cy={c.y} r={c.r} />
        ))}
      </g>

      <g style={glowOf('fruit')}>
        {APPLES.map((a) => (
          <g key={`${a.x}-${a.y}`}>
            <circle cx={a.x} cy={a.y} r="5" fill={colorOf('fruit')} />
            <circle cx={a.x - 1.8} cy={a.y - 1.8} r="1.3" fill="#FFFFFF" opacity="0.6" />
          </g>
        ))}
      </g>
    </svg>
  )
}

import type { PlantPart } from '../domain/types'

interface PlantPictureProps {
  /** Vyznačená část rostliny; ostatní části jsou šedé. Bez hodnoty je celá rostlina barevná. */
  readonly highlightedPart?: PlantPart
  readonly className?: string
}

const PART_COLORS: Readonly<Record<PlantPart, string>> = {
  root: '#A0622E',
  stem: '#2E9E4F',
  leaf: '#5BC46A',
  flower: '#FF6FB5',
  fruit: '#E8365D',
}

const MUTED_COLOR = '#CBC5DC'

/**
 * Rostlina se všemi pěti částmi (kořen, stonek, list, květ, plod) na jednom obrázku.
 * Vyznačená část je barevná a svítí, ostatní šedé – dítě tak porovnává jen polohu a tvar části.
 */
export function PlantPicture({ highlightedPart, className }: PlantPictureProps) {
  const colorOf = (part: PlantPart) => (highlightedPart === undefined || highlightedPart === part ? PART_COLORS[part] : MUTED_COLOR)
  const glowOf = (part: PlantPart) =>
    highlightedPart === part ? { filter: 'drop-shadow(0 0 2.5px #FFC83D) drop-shadow(0 0 2.5px #FFC83D)' } : undefined

  return (
    <svg viewBox="0 0 80 100" className={className} aria-hidden="true">
      <rect x="0" y="62" width="80" height="38" rx="6" fill="#F6E7D6" />
      <path d="M4 62 H76" stroke="#C9A27E" strokeWidth="2" strokeLinecap="round" />

      <g style={glowOf('root')} stroke={colorOf('root')} strokeLinecap="round" fill="none">
        <path d="M40 62 L40 92" strokeWidth="4" />
        <path d="M40 70 L28 80 M40 70 L53 79 M40 80 L31 90 M40 81 L50 91" strokeWidth="2.5" />
      </g>

      <g style={glowOf('stem')}>
        <path d="M40 62 L40 20" stroke={colorOf('stem')} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M40 38 Q50 34 55 30" stroke={colorOf('stem')} strokeWidth="3" fill="none" strokeLinecap="round" />
      </g>

      <g style={glowOf('leaf')} fill={colorOf('leaf')}>
        <path d="M40 52 Q26 40 14 46 Q26 58 40 52 Z" />
        <path d="M40 46 Q54 34 66 40 Q54 52 40 46 Z" />
      </g>

      <g style={glowOf('flower')}>
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="40" cy="9" rx="4.5" ry="7" fill={colorOf('flower')} transform={`rotate(${angle} 40 15)`} />
        ))}
        <circle cx="40" cy="15" r="4" fill={highlightedPart === undefined || highlightedPart === 'flower' ? '#FFC83D' : '#C4BFD2'} />
      </g>

      <g style={glowOf('fruit')}>
        <circle cx="58" cy="36" r="8" fill={colorOf('fruit')} />
        <circle cx="55" cy="33" r="2.2" fill="#FFFFFF" opacity="0.6" />
      </g>
    </svg>
  )
}

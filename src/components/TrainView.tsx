import { MAX_WAGON_LENGTH } from '../domain/trains'

/**
 * Každá délka vagonku má svou barvu: dítě si časem zapamatuje „modrý je dvojka“ a délky
 * pozná bez počítání políček.
 */
const WAGON_COLORS: Readonly<Record<number, { readonly fill: string; readonly stroke: string }>> = {
  1: { fill: '#FFD23F', stroke: '#C99A00' },
  2: { fill: '#4CC9F0', stroke: '#1E8FB5' },
  3: { fill: '#9B82FF', stroke: '#5B3FD6' },
  4: { fill: '#FF8A6B', stroke: '#D9583A' },
  5: { fill: '#3BCB7F', stroke: '#1F9D63' },
}

const CELL = 10
// Koleje i všechny vláčky mají stejné měřítko (nejdelší vláček = dva nejdelší vagonky),
// aby šlo délky porovnat i okem.
const MAX_CELLS = 2 * MAX_WAGON_LENGTH
const VIEW_WIDTH = MAX_CELLS * CELL + 2

function Wagon({ x, length }: { readonly x: number; readonly length: number }) {
  const color = WAGON_COLORS[length] ?? WAGON_COLORS[1]!
  const width = length * CELL - 1
  return (
    <g>
      <rect x={x} y="1" width={width} height="9" rx="1.8" fill={color.fill} stroke={color.stroke} strokeWidth="0.8" />
      {/* Políčka uvnitř vagonku: délka se dá spočítat, ne jen odhadnout. */}
      {Array.from({ length: length - 1 }, (_, index) => (
        <line
          key={index}
          x1={x + (index + 1) * CELL - 0.5}
          y1="2.5"
          x2={x + (index + 1) * CELL - 0.5}
          y2="8.5"
          stroke="#FFFFFF"
          strokeWidth="0.9"
          opacity="0.75"
        />
      ))}
      <circle cx={x + 2.6} cy="11.3" r="1.7" fill="#2D2A4A" />
      <circle cx={x + width - 2.6} cy="11.3" r="1.7" fill="#2D2A4A" />
    </g>
  )
}

/** Vláček ze dvou vagonků (možnost v kvízu). */
export function TrainWagons({ wagons, className }: { readonly wagons: readonly [number, number]; readonly className?: string }) {
  const [first, second] = wagons
  return (
    <svg viewBox={`0 0 ${VIEW_WIDTH} 13.5`} className={className} aria-hidden="true">
      <Wagon x={1} length={first} />
      <Wagon x={1 + first * CELL} length={second} />
    </svg>
  )
}

/** Koleje dané délky: prázdná čárkovaná políčka, na která se má vláček přesně vejít. */
export function TrainTrack({ length, className }: { readonly length: number; readonly className?: string }) {
  return (
    <svg viewBox={`0 0 ${VIEW_WIDTH} 14`} className={className} aria-hidden="true">
      {Array.from({ length }, (_, index) => (
        <rect
          key={index}
          x={1 + index * CELL + 0.5}
          y="1"
          width={CELL - 2}
          height="8"
          rx="1.2"
          fill="#F4F1FF"
          stroke="#9B82FF"
          strokeWidth="0.7"
          strokeDasharray="1.6 1.2"
        />
      ))}
      <line x1="1" y1="11.5" x2={1 + length * CELL - 1} y2="11.5" stroke="#8A7F9E" strokeWidth="1" />
      <line x1="1" y1="13.2" x2={1 + length * CELL - 1} y2="13.2" stroke="#8A7F9E" strokeWidth="1" />
    </svg>
  )
}

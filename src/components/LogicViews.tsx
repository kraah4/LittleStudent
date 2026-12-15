import type { JSX } from 'react'
import {
  type CircleDesignId,
  type CircleQuarter,
  type LatinGridQuestionData,
  type LogicColor,
  type LogicPicture,
  type LogicSymbol,
  type QuarterPiece,
} from '../domain/logic'

/** Sytější barvy než zbytek aplikace – v logice rozhoduje, aby se barvy nedaly splést. */
const SYMBOL_COLORS: Readonly<Record<LogicColor, string>> = {
  red: '#E53950',
  blue: '#2F6BFF',
  yellow: '#F5C400',
  green: '#22B35E',
  purple: '#9B4DFF',
  orange: '#FF8A1F',
}

function shapePath(symbol: LogicSymbol): JSX.Element {
  switch (symbol.shape) {
    case 'circle':
      return <circle cx="50" cy="50" r="36" />
    case 'triangle':
      return <polygon points="50,12 88,84 12,84" />
    case 'square':
      return <rect x="16" y="16" width="68" height="68" rx="4" />
    case 'heart':
      return <path d="M50 86 C20 64 10 48 10 34 C10 20 22 12 32 12 C41 12 47 18 50 25 C53 18 59 12 68 12 C78 12 90 20 90 34 C90 48 80 64 50 86 Z" />
    case 'star':
      return <polygon points="50,8 61,38 92,38 67,57 76,88 50,70 24,88 33,57 8,38 39,38" />
    case 'arrow':
      // Šipka míří nahoru; směr dává rotace, aby se dalo porovnávat jen natočení.
      return <polygon points="50,12 82,46 62,46 62,88 38,88 38,46 18,46" />
  }
}

export function LogicSymbolView({ symbol, className = 'size-full' }: { readonly symbol: LogicSymbol; readonly className?: string }) {
  const color = SYMBOL_COLORS[symbol.color]
  const onDisc = symbol.disc !== undefined
  const shapeFill = onDisc ? '#FFFFFF' : symbol.outline ? 'none' : color
  const shapeStroke = onDisc ? '#1F1A33' : symbol.outline ? color : '#1F1A33'
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {onDisc && <circle cx="50" cy="50" r="46" fill={symbol.disc === 'dark' ? '#26222F' : '#A29DAD'} />}
      <g
        transform={`rotate(${symbol.rotation} 50 50)${onDisc ? ' translate(20 20) scale(0.6)' : ''}`}
        fill={shapeFill}
        stroke={shapeStroke}
        strokeWidth={symbol.outline ? 6 : 2.5}
        strokeLinejoin="round"
      >
        {shapePath(symbol)}
      </g>
    </svg>
  )
}

export function LogicPictureView({ picture, className }: { readonly picture: LogicPicture; readonly className?: string }) {
  if (picture.kind === 'symbol') return <LogicSymbolView symbol={picture.symbol} className={className} />
  return (
    <span className={`grid place-items-center leading-none ${className ?? ''}`} aria-hidden="true">
      {picture.emoji}
    </span>
  )
}

export function LatinGridView({ grid, answer }: { readonly grid: LatinGridQuestionData; readonly answer?: LogicSymbol }) {
  return (
    <div
      className="card-shadow grid gap-1 rounded-2xl bg-white p-2"
      style={{
        gridTemplateColumns: `repeat(${grid.size}, minmax(0, 1fr))`,
        // Tabulka se vejde na výšku i na šířku; na šířku vedle ní ještě musí být možnosti.
        width: `min(${grid.size === 3 ? 16 : 19}rem, 82vw, ${grid.size === 3 ? 40 : 46}dvh)`,
      }}
    >
      {grid.cells.map((cell, index) => (
        <span key={index} className="grid aspect-square place-items-center rounded-lg border-2 border-ink/10 p-1">
          {cell ? (
            <LogicSymbolView symbol={cell} />
          ) : answer ? (
            <LogicSymbolView symbol={answer} />
          ) : (
            <span className="text-[min(2.5rem,7dvh)] font-extrabold text-violet-brand">?</span>
          )}
        </span>
      ))}
    </div>
  )
}

export function SequenceView({ items, answer }: { readonly items: readonly LogicPicture[]; readonly answer?: LogicPicture }) {
  return (
    <ol className="card-shadow flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl bg-white p-2">
      {items.map((item, index) => (
        <li key={index} className="grid size-[min(2.9rem,10.5vw,9dvh)] place-items-center text-[min(2.2rem,8vw,7dvh)]">
          <LogicPictureView picture={item} className="size-full" />
        </li>
      ))}
      <li className="grid size-[min(2.9rem,10.5vw,9dvh)] place-items-center rounded-lg border-2 border-dashed border-violet-brand text-[min(2.2rem,8vw,7dvh)] font-extrabold text-violet-brand">
        {answer ? <LogicPictureView picture={answer} className="size-full" /> : '?'}
      </li>
    </ol>
  )
}

/**
 * Stín z emoji: brightness(0) z barevného obrázku udělá černou siluetu stejného tvaru,
 * takže stíny není potřeba kreslit a vždy přesně sedí k obrázku na daném zařízení.
 */
export function EmojiShadow({ emoji, isShadow, className = '' }: { readonly emoji: string; readonly isShadow: boolean; readonly className?: string }) {
  return (
    <span className={`leading-none ${className}`} style={isShadow ? { filter: 'brightness(0)' } : undefined} aria-hidden="true">
      {emoji}
    </span>
  )
}

// ---------------------------------------------------------------------------
// Kruh ze čtvrtek
// ---------------------------------------------------------------------------

/** Celý obrázek v kruhu (střed 50,50, poloměr 46). Čtvrtky se z něj jen vyřezávají. */
function CircleDesign({ designId }: { readonly designId: CircleDesignId }): JSX.Element {
  switch (designId) {
    case 'rings':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#7FC8E8" />
          <circle cx="50" cy="50" r="32" fill="#F5D400" />
          <circle cx="50" cy="50" r="20" fill="#7FC8E8" />
          <circle cx="50" cy="50" r="8" fill="#26222F" />
        </>
      )
    case 'smiley':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#FFD23F" />
          <circle cx="34" cy="38" r="6" fill="#26222F" />
          <circle cx="66" cy="38" r="6" fill="#26222F" />
          <path d="M28 60 Q50 82 72 60" fill="none" stroke="#26222F" strokeWidth="6" strokeLinecap="round" />
          <circle cx="24" cy="58" r="6" fill="#FF8FA3" />
        </>
      )
    case 'flower':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#B9E8A8" />
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="50" cy="26" rx="11" ry="18" fill="#FF6FB5" transform={`rotate(${angle} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="10" fill="#F5C400" />
        </>
      )
    case 'ball':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#FFFFFF" />
          <path d="M50 4 A46 46 0 0 1 96 50 L50 50 Z" fill="#E53950" />
          <path d="M50 96 A46 46 0 0 1 4 50 L50 50 Z" fill="#2F6BFF" />
          <circle cx="50" cy="50" r="46" fill="none" stroke="#26222F" strokeWidth="3" />
        </>
      )
    case 'pizza':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#E8A04A" />
          <circle cx="50" cy="50" r="38" fill="#F5D46B" />
          <circle cx="32" cy="30" r="7" fill="#C8323C" />
          <circle cx="68" cy="62" r="7" fill="#C8323C" />
          <circle cx="66" cy="28" r="5" fill="#3E8E41" />
          <circle cx="30" cy="70" r="5" fill="#3E8E41" />
          <circle cx="52" cy="78" r="4" fill="#26222F" />
        </>
      )
    case 'clock':
      return (
        <>
          <circle cx="50" cy="50" r="46" fill="#FFFFFF" stroke="#7C5CFF" strokeWidth="5" />
          {[0, 90, 180, 270].map((angle) => (
            <rect key={angle} x="47" y="10" width="6" height="10" fill="#26222F" transform={`rotate(${angle} 50 50)`} />
          ))}
          <path d="M50 50 L50 24" stroke="#26222F" strokeWidth="5" strokeLinecap="round" />
          <path d="M50 50 L70 60" stroke="#FF7A59" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="50" r="5" fill="#26222F" />
        </>
      )
  }
}

const QUARTER_ORIGIN: Readonly<Record<CircleQuarter, readonly [number, number]>> = {
  'top-left': [0, 0],
  'top-right': [50, 0],
  'bottom-right': [50, 50],
  'bottom-left': [0, 50],
}

/** Jedna čtvrtka – výřez celého obrázku, takže sedí natočením i obsahem. */
export function QuarterPieceView({ piece, className = 'size-full' }: { readonly piece: QuarterPiece; readonly className?: string }) {
  const [x, y] = QUARTER_ORIGIN[piece.quarter]
  return (
    <svg viewBox={`${x} ${y} 50 50`} className={className} aria-hidden="true">
      <CircleDesign designId={piece.designId} />
    </svg>
  )
}

export function CircleWithMissingQuarter({
  designId,
  missingQuarter,
  isComplete,
}: {
  readonly designId: CircleDesignId
  readonly missingQuarter: CircleQuarter
  readonly isComplete: boolean
}) {
  const [x, y] = QUARTER_ORIGIN[missingQuarter]
  const maskId = `missing-${missingQuarter}`
  return (
    <svg viewBox="0 0 100 100" className="size-[min(13rem,60vw,34dvh)]" aria-hidden="true">
      <defs>
        <mask id={maskId}>
          <rect width="100" height="100" fill="white" />
          {!isComplete && <rect x={x} y={y} width="50" height="50" fill="black" />}
        </mask>
      </defs>
      <g mask={`url(#${maskId})`}>
        <CircleDesign designId={designId} />
      </g>
      {!isComplete && (
        <>
          <rect x={x + 2} y={y + 2} width="46" height="46" rx="6" fill="none" stroke="#7C5CFF" strokeWidth="2" strokeDasharray="5 4" />
          <text x={x + 25} y={y + 34} textAnchor="middle" fontSize="26" fontWeight="800" fill="#7C5CFF">
            ?
          </text>
        </>
      )}
      {/* Tenké spáry ukazují, že je kruh složený ze čtyř dílků. */}
      <path d="M50 2 V98 M2 50 H98" stroke="#FFFFFF" strokeWidth="1.5" />
    </svg>
  )
}

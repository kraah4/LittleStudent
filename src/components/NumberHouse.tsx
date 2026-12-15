import type { ReactNode } from 'react'

interface NumberHouseProps {
  readonly total: number
  readonly knownPart: number
  readonly knownSide: 'left' | 'right'
  /** Okénko s odpovědí dítěte – vykreslí ho obrazovka cvičení (barva podle fáze, animace). */
  readonly answerSlot: ReactNode
}

/**
 * Školní „domeček“ pro rozklad čísel: ve střeše celek, v patře dvě části, které ho dají
 * dohromady. Stejný obrázek, jaký děti znají z pracovních sešitů.
 * Velikost se řídí písmem rodiče (em), takže domeček roste a zmenšuje se jako příklad.
 */
export function NumberHouse({ total, knownPart, knownSide, answerSlot }: NumberHouseProps) {
  const knownCell = (
    <span className="grid min-w-[1.4em] place-items-center rounded-3xl border-4 border-transparent px-[0.15em] py-[0.1em]">
      {knownPart}
    </span>
  )
  return (
    // Šířku určuje patro, střecha se mu přizpůsobí.
    <div className="inline-flex flex-col items-stretch">
      <div className="relative -mx-[0.2em] h-[1.15em]">
        <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          <path d="M3 48 L50 3 L97 48 Z" fill="#FF7A59" stroke="#E2603F" strokeWidth="3" strokeLinejoin="round" />
        </svg>
        <span className="absolute inset-x-0 bottom-[0.04em] text-center text-[0.6em] leading-none text-white">{total}</span>
      </div>
      <div className="flex items-center justify-center gap-[0.1em] rounded-b-2xl border-4 border-t-0 border-ink/15 bg-white/80 px-[0.15em] pt-[0.1em] pb-[0.1em]">
        {knownSide === 'left' ? knownCell : answerSlot}
        <span className="h-[1em] w-1 rounded-full bg-ink/15" aria-hidden="true" />
        {knownSide === 'left' ? answerSlot : knownCell}
      </div>
    </div>
  )
}

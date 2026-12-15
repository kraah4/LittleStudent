import { useI18n } from '../i18n/I18nContext'

interface ProgressDotsProps {
  readonly totalCount: number
  readonly currentIndex: number
  /** Výsledky už zodpovězených otázek – stačí vědět, jestli byly napoprvé správně. */
  readonly outcomes: readonly { readonly solvedOnFirstTry: boolean }[]
}

export function ProgressDots({ totalCount, currentIndex, outcomes }: ProgressDotsProps) {
  const { messages } = useI18n()
  return (
    <ol
      className="flex flex-1 flex-wrap items-center justify-center gap-1.5"
      aria-label={messages.exercise.progress(Math.min(currentIndex + 1, totalCount), totalCount)}
    >
      {Array.from({ length: totalCount }, (_, index) => {
        const outcome = outcomes[index]
        let colorClass = 'bg-ink/10'
        if (outcome?.solvedOnFirstTry) colorClass = 'bg-mint'
        else if (outcome) colorClass = 'bg-coral'
        else if (index === currentIndex) colorClass = 'bg-violet-brand scale-125'
        return <li key={index} className={`size-2.5 rounded-full transition-all duration-300 sm:size-3 ${colorClass}`} />
      })}
    </ol>
  )
}

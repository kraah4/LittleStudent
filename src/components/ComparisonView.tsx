import { motion } from 'motion/react'
import { formatComparisonSide } from '../domain/quizFeedback'
import type { ComparisonSide } from '../domain/quiz'
import type { ComparisonSign } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

const GROUP_SIZE = 5

/** Řada po pěticích (•••••  ••) – počet se pozná bez počítání po jedné, jako na prstech. */
function GroupedItems({
  count,
  render,
  alignStart = false,
}: {
  readonly count: number
  readonly render: (index: number) => React.ReactNode
  readonly alignStart?: boolean
}) {
  return (
    <span className={`flex flex-wrap gap-x-2 gap-y-1 ${alignStart ? 'justify-start' : 'justify-center'}`}>
      {Array.from({ length: Math.ceil(count / GROUP_SIZE) }, (_, groupIndex) => (
        <span key={groupIndex} className="flex gap-0.5">
          {Array.from({ length: Math.min(GROUP_SIZE, count - groupIndex * GROUP_SIZE) }, (_, itemIndex) =>
            render(groupIndex * GROUP_SIZE + itemIndex),
          )}
        </span>
      ))}
    </span>
  )
}

interface ComparisonPromptProps {
  readonly left: ComparisonSide
  readonly right: ComparisonSide
  readonly objectEmoji?: string
  /** Znaménko v prostředním okénku (po správné odpovědi nebo po odhalení). */
  readonly shownSign?: ComparisonSign
  readonly signTone: 'waiting' | 'correct' | 'revealed'
}

/** Zadání porovnávání: levá strana, okénko pro znaménko, pravá strana. */
export function ComparisonPrompt({ left, right, objectEmoji, shownSign, signTone }: ComparisonPromptProps) {
  const { messages } = useI18n()
  const usesSmallerText = Boolean(left.expression || right.expression) || Math.max(left.value, right.value) >= 10

  const renderSide = (side: ComparisonSide, label: string) =>
    objectEmoji ? (
      <span
        className="card-shadow flex min-h-28 w-full items-center landscape-short:min-h-20 justify-center rounded-3xl bg-white px-1 py-2 text-[clamp(0.95rem,min(4.6vw,7dvh),2rem)] leading-none overflow-hidden"
        role="img"
        aria-label={`${label}: ${messages.quiz.objectCount(side.value)}`}
      >
        <GroupedItems count={side.value} render={(index) => <span key={index}>{objectEmoji}</span>} />
      </span>
    ) : (
      <span className="text-center whitespace-nowrap" aria-label={`${label}: ${formatComparisonSide(side)}`}>
        {formatComparisonSide(side)}
      </span>
    )

  const toneClass = {
    waiting: 'border-violet-brand/40 bg-white text-ink/25',
    correct: 'border-mint bg-[#E5FBEF] text-[#1F9D63]',
    revealed: 'border-violet-brand bg-[#EDE7FF] text-violet-brand',
  }[signTone]

  // minmax(0, …): strany se smí zúžit pod šířku obsahu, jinak by řada pěti obrázků vytlačila pravou stranu z obrazovky.
  return (
    <div
      className={`grid w-full max-w-xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 leading-none font-extrabold tabular-nums ${
        usesSmallerText ? 'text-[clamp(1.75rem,min(10vw,13dvh),4.5rem)]' : 'text-[clamp(2.25rem,min(16vw,16dvh),6rem)]'
      }`}
    >
      {renderSide(left, messages.quiz.leftSide)}
      <motion.span
        key={shownSign ?? 'empty'}
        className={`grid size-[1.5em] place-items-center rounded-3xl border-4 text-[clamp(1.75rem,min(12vw,12dvh),4.5rem)] ${toneClass}`}
        initial={{ scale: shownSign ? 0.6 : 1 }}
        animate={{ scale: 1 }}
      >
        {shownSign ?? '?'}
      </motion.span>
      {renderSide(right, messages.quiz.rightSide)}
    </div>
  )
}

/** Po chybě: obě čísla jako řady teček vedle sebe, aby bylo vidět, kde je víc. */
export function ComparisonExplanation({ left, right }: { readonly left: ComparisonSide; readonly right: ComparisonSide }) {
  const rows = [
    { side: left, color: 'bg-violet-brand' },
    { side: right, color: 'bg-coral' },
  ]
  return (
    <div className="card-shadow flex flex-col gap-2 rounded-3xl bg-white px-4 py-3 landscape-short:gap-1 landscape-short:py-2" aria-hidden="true">
      {rows.map(({ side, color }, rowIndex) => (
        <div key={rowIndex} className="flex items-center gap-3">
          <span className="w-10 text-right text-2xl font-extrabold tabular-nums">{side.value}</span>
          {/* Zarovnání doleva: delší řada = víc, to je vidět na první pohled. */}
          <GroupedItems
            alignStart
            count={side.value}
            render={(index) => (
              <motion.span
                key={index}
                className={`size-4 rounded-full sm:size-5 landscape-short:size-3.5 ${color}`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.03 + rowIndex * 0.2 }}
              />
            )}
          />
        </div>
      ))}
    </div>
  )
}

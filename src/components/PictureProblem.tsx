import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import type { ArithmeticProblem, PicturePresentation } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

interface PictureProblemProps {
  readonly problem: ArithmeticProblem
  readonly presentation: PicturePresentation
  /** Odpověď je vyřešená nebo odhalená: zvedne se hrnek a předměty se očíslují. */
  readonly isSolved: boolean
  /** Okénko s odpovědí dítěte – vykreslí ho obrazovka cvičení (barva podle fáze, animace). */
  readonly answerSlot: ReactNode
}

const ITEM_CLASS = 'relative grid place-items-center leading-none'
const CARD_CLASS = 'card-shadow rounded-3xl bg-white p-[0.35em]'
// Velikost předmětů: na telefonu na výšku i na šířku se musí vejít i nad klávesnici.
const ITEMS_FONT_CLASS = 'text-[clamp(1.75rem,min(10vw,5.5dvh),2.75rem)] landscape-short:text-[clamp(1.2rem,6dvh,2rem)]'
const PROMPT_CLASS = 'text-center text-[clamp(1.25rem,5.5vw,1.75rem)] leading-tight font-extrabold landscape-short:text-lg'
const ANSWER_ROW_CLASS =
  'flex items-center gap-[0.25em] text-[clamp(2rem,min(11vw,7dvh),3.75rem)] leading-none font-extrabold tabular-nums landscape-short:text-[clamp(1.5rem,9dvh,2.25rem)]'

/** Pořadové číslo v rohu předmětu po vyřešení: dítě vidí, jak se počítalo. */
function CountBadge({ value }: { readonly value: number }) {
  return (
    <motion.span
      className="absolute -top-[0.15em] -right-[0.2em] grid size-[0.62em] place-items-center rounded-full bg-violet-brand text-[0.45em] font-extrabold text-white"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: value * 0.12 }}
    >
      {value}
    </motion.span>
  )
}

/** Mřížka předmětů; counted říká, které se počítají (u smíchaných jen hledaný druh). */
function ItemGrid({
  items,
  counted,
  columns,
  showNumbers,
  numberOffset = 0,
}: {
  readonly items: readonly string[]
  readonly counted: (item: string) => boolean
  readonly columns: number
  readonly showNumbers: boolean
  readonly numberOffset?: number
}) {
  let order = numberOffset
  return (
    <span className="grid gap-[0.12em]" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }} aria-hidden="true">
      {items.map((item, index) => {
        const isCounted = counted(item)
        if (isCounted) order++
        return (
          <span key={index} className={ITEM_CLASS}>
            {item}
            {showNumbers && isCounted && <CountBadge value={order} />}
          </span>
        )
      })}
    </span>
  )
}

/** Hrnek dnem vzhůru – zakrývá předměty, po vyřešení se zvedne. */
function Cup() {
  return (
    <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true">
      <path d="M12 88 C12 40 24 14 50 14 C76 14 88 40 88 88 Z" fill="#FF9F80" stroke="#E2603F" strokeWidth="4" strokeLinejoin="round" />
      <rect x="4" y="84" width="92" height="12" rx="6" fill="#FFB49B" stroke="#E2603F" strokeWidth="4" />
      <path d="M86 42 C100 42 100 68 87 68" fill="none" stroke="#E2603F" strokeWidth="6" strokeLinecap="round" />
      <circle cx="36" cy="46" r="5" fill="#FFFFFF" opacity="0.7" />
      <circle cx="56" cy="60" r="5" fill="#FFFFFF" opacity="0.7" />
      <circle cx="44" cy="74" r="4" fill="#FFFFFF" opacity="0.7" />
    </svg>
  )
}

/** Čárky po pěti: čtyři svislé a pátá přes ně šikmo, jak je děti kreslí v sešitě. */
function TallyGroup({ count }: { readonly count: number }) {
  const lines = Math.min(count, 4)
  return (
    <svg viewBox="0 0 50 50" className="h-[1.3em] w-[1.3em]" aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <line key={index} x1={9 + index * 10} y1="6" x2={9 + index * 10} y2="44" stroke="#2D2A4A" strokeWidth="4.5" strokeLinecap="round" />
      ))}
      {count >= 5 && <line x1="2" y1="38" x2="46" y2="12" stroke="#FF7A59" strokeWidth="4.5" strokeLinecap="round" />}
    </svg>
  )
}

const TALLY_GROUP_SIZE = 5

export function PictureProblem({ problem, presentation, isSolved, answerSlot }: PictureProblemProps) {
  const { messages } = useI18n()

  switch (presentation.kind) {
    case 'count': {
      const columns = Math.min(5, presentation.items.length)
      const isMixed = presentation.items.some((item) => item !== presentation.objectId)
      return (
        <div className="flex flex-col items-center gap-3 landscape-short:gap-2">
          <p className={PROMPT_CLASS}>
            {messages.exercise.howManyHere} <span className="text-[1.3em]">{presentation.objectId}</span>?
          </p>
          <span className={`${CARD_CLASS} ${ITEMS_FONT_CLASS}`}>
            <ItemGrid
              items={presentation.items}
              counted={(item) => !isMixed || item === presentation.objectId}
              columns={columns}
              showNumbers={isSolved}
            />
          </span>
          <span className={ANSWER_ROW_CLASS}>{answerSlot}</span>
        </div>
      )
    }
    case 'groups': {
      const group = (count: number, offset: number) => (
        <span className={`${CARD_CLASS} ${ITEMS_FONT_CLASS}`}>
          <ItemGrid
            items={Array(count).fill(presentation.objectId)}
            counted={() => true}
            columns={Math.min(3, count)}
            showNumbers={isSolved}
            numberOffset={offset}
          />
        </span>
      )
      return (
        <div className="flex flex-col items-center gap-3 landscape-short:gap-2">
          <p className={PROMPT_CLASS}>{messages.exercise.howManyTogether}</p>
          <span className="flex items-center gap-2">
            {group(problem.left, 0)}
            <span className="text-[clamp(2rem,9vw,3rem)] font-extrabold text-violet-brand">+</span>
            {group(problem.right, problem.left)}
          </span>
          <span className={ANSWER_ROW_CLASS}>
            <span className="text-ink/40">=</span>
            {answerSlot}
          </span>
        </div>
      )
    }
    case 'hidden': {
      const visible: string[] = Array(problem.right).fill(presentation.objectId)
      const hidden: string[] = Array(problem.answer).fill(presentation.objectId)
      return (
        <div className="flex flex-col items-center gap-3 landscape-short:gap-2">
          <p className={PROMPT_CLASS}>
            {messages.exercise.inTotal} {problem.left} <span className="text-[1.3em]">{presentation.objectId}</span>
          </p>
          <span className={`${CARD_CLASS} ${ITEMS_FONT_CLASS} flex items-center gap-[0.4em]`}>
            <ItemGrid items={visible} counted={() => true} columns={Math.min(5, visible.length)} showNumbers={false} />
            {/* Hrnek má pevnou velikost: podle šířky by šlo uhodnout, kolik se pod něj schovalo. */}
            <span className="relative grid size-[2.5em] place-items-center">
              <span className={`text-[0.78em] ${isSolved ? '' : 'invisible'}`}>
                <ItemGrid items={hidden} counted={() => true} columns={3} showNumbers={isSolved} />
              </span>
              <motion.span
                className="absolute inset-[-0.15em]"
                initial={false}
                // Hrnek se zvedne a zmizí – zůstal by přes nadpis i přes odhalené předměty.
                animate={isSolved ? { y: '-60%', rotate: -15, opacity: 0 } : { y: 0, rotate: 0, opacity: 1 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              >
                <Cup />
              </motion.span>
            </span>
          </span>
          <span className={ANSWER_ROW_CLASS}>
            <span className="text-[0.5em] text-ink/60">{messages.exercise.underCup}</span>
            {answerSlot}
          </span>
        </div>
      )
    }
    case 'tally': {
      const groups = Array.from({ length: Math.ceil(problem.answer / TALLY_GROUP_SIZE) }, (_, index) =>
        Math.min(TALLY_GROUP_SIZE, problem.answer - index * TALLY_GROUP_SIZE),
      )
      return (
        <div className="flex flex-col items-center gap-3 landscape-short:gap-2">
          <p className={PROMPT_CLASS}>{messages.exercise.howManyLines}</p>
          <span className={`${CARD_CLASS} flex gap-[0.3em] px-[0.5em] text-[clamp(2.5rem,min(13vw,7dvh),3.5rem)] landscape-short:text-[clamp(1.75rem,11dvh,2.75rem)]`} aria-hidden="true">
            {groups.map((count, index) => (
              <span key={index} className="flex flex-col items-center">
                <TallyGroup count={count} />
                {/* Po vyřešení počet pod každou skupinou: pětky se pak sčítají snadno. */}
                <span className={`text-[0.35em] font-extrabold text-violet-brand ${isSolved ? '' : 'invisible'}`}>{count}</span>
              </span>
            ))}
          </span>
          <span className={ANSWER_ROW_CLASS}>{answerSlot}</span>
        </div>
      )
    }
  }
}

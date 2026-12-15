import { motion } from 'motion/react'
import type { ArithmeticProblem } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

interface TenFrameHintProps {
  readonly problem: ArithmeticProblem
}

const CELLS_PER_FRAME = 10

/**
 * Desítkové rámečky jako ve škole: 2 řady po 5 políčkách. U větších čísel jsou názornější
 * než řada jablíček – dítě hned vidí „jedna plná desítka a ještě 3“.
 * Sčítání: první číslo fialově, přičtené oranžově. Odčítání: ubrané tečky přeškrtnuté.
 */
export function TenFrameHint({ problem }: TenFrameHintProps) {
  const { messages } = useI18n()
  const isAddition = problem.operation === '+'
  const shownTotal = isAddition ? problem.answer : problem.left
  const frameCount = Math.max(1, Math.ceil(shownTotal / CELLS_PER_FRAME))

  const description = isAddition
    ? messages.exercise.appleHintAddition(problem.left, problem.right, problem.answer)
    : messages.exercise.appleHintSubtraction(problem.left, problem.right, problem.answer)

  const describeCell = (position: number): 'empty' | 'first' | 'added' | 'removed' => {
    if (position >= shownTotal) return 'empty'
    if (isAddition) return position < problem.left ? 'first' : 'added'
    return position >= problem.answer ? 'removed' : 'first'
  }

  return (
    <div
      className="card-shadow flex flex-wrap items-center justify-center gap-3 rounded-3xl bg-white px-4 py-3 landscape-short:gap-2 landscape-short:py-2"
      role="img"
      aria-label={description}
    >
      {Array.from({ length: frameCount }, (_, frameIndex) => (
        <div key={frameIndex} className="grid grid-cols-5 gap-1 rounded-xl border-2 border-ink/15 p-1">
          {Array.from({ length: CELLS_PER_FRAME }, (_, cellIndex) => {
            const position = frameIndex * CELLS_PER_FRAME + cellIndex
            const state = describeCell(position)
            return (
              <span key={cellIndex} className="relative grid size-6 place-items-center rounded-md bg-ink/5 sm:size-7 landscape-short:size-5">
                {state !== 'empty' && (
                  <motion.span
                    className={`size-4 rounded-full sm:size-5 landscape-short:size-3.5 ${
                      state === 'added' ? 'bg-coral' : state === 'removed' ? 'bg-violet-brand/30' : 'bg-violet-brand'
                    }`}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: position * 0.03, type: 'spring', stiffness: 400, damping: 15 }}
                  />
                )}
                {state === 'removed' && (
                  <span className="absolute inset-0 grid place-items-center text-sm font-extrabold text-coral" aria-hidden="true">
                    ✕
                  </span>
                )}
              </span>
            )
          })}
        </div>
      ))}
      <span className="text-3xl font-extrabold text-violet-brand">= {problem.answer}</span>
    </div>
  )
}

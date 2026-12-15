import { motion } from 'motion/react'
import type { ArithmeticProblem } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

interface CountingHintProps {
  readonly problem: ArithmeticProblem
}

/** Názorná nápověda po poslední chybě: jablíčka místo čísel, odčítání jako přeškrtnutá jablíčka. */
export function CountingHint({ problem }: CountingHintProps) {
  const { messages } = useI18n()
  const apples = (count: number, keyPrefix: string, crossedOutFrom = Infinity) =>
    Array.from({ length: count }, (_, index) => (
      <motion.span
        key={`${keyPrefix}-${index}`}
        className="relative inline-block"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: index * 0.08, type: 'spring', stiffness: 400, damping: 15 }}
      >
        {/* Zprůhledníme jen jablko, křížek musí zůstat výrazný. */}
        <span className={index >= crossedOutFrom ? 'opacity-30' : ''}>🍎</span>
        {index >= crossedOutFrom && (
          <span className="absolute inset-0 grid place-items-center font-extrabold text-coral" aria-hidden="true">
            ✕
          </span>
        )}
      </motion.span>
    ))

  const description =
    problem.operation === '+'
      ? messages.exercise.appleHintAddition(problem.left, problem.right, problem.answer)
      : messages.exercise.appleHintSubtraction(problem.left, problem.right, problem.answer)

  return (
    <div
      className="card-shadow flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-3xl bg-white px-4 py-3 text-3xl"
      role="img"
      aria-label={description}
    >
      {problem.operation === '+' ? (
        <>
          <span className="flex gap-0.5">{apples(problem.left, 'left')}</span>
          <span className="font-extrabold text-violet-brand">+</span>
          <span className="flex gap-0.5">{apples(problem.right, 'right')}</span>
        </>
      ) : (
        <span className="flex gap-0.5">{apples(problem.left, 'left', problem.left - problem.right)}</span>
      )}
      <span className="font-extrabold text-violet-brand">=</span>
      <span className="font-extrabold">{problem.answer}</span>
    </div>
  )
}

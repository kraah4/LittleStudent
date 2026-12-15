import { AnimatePresence, motion } from 'motion/react'

interface MascotProps {
  readonly message?: string
  readonly mood?: 'neutral' | 'happy' | 'encouraging'
  /** Klíč zprávy – stejný text znovu (např. druhá pochvala za sebou) má znovu naskočit. */
  readonly messageKey?: string
}

const MASCOT_BY_MOOD = { neutral: '🦊', happy: '🦊', encouraging: '🦊' } as const

export function Mascot({ message, mood = 'neutral', messageKey }: MascotProps) {
  return (
    <div className="flex min-h-20 items-center justify-center gap-3" aria-live="polite">
      <motion.span
        aria-hidden="true"
        className="text-5xl sm:text-6xl"
        animate={mood === 'happy' ? { y: [0, -14, 0], rotate: [0, -8, 8, 0] } : { y: 0, rotate: 0 }}
        transition={{ duration: 0.6 }}
        key={`${mood}-${messageKey ?? ''}`}
      >
        {MASCOT_BY_MOOD[mood]}
      </motion.span>
      <AnimatePresence mode="wait">
        {message && (
          <motion.p
            key={messageKey ?? message}
            className="card-shadow relative max-w-xs rounded-3xl bg-white px-4 py-2 text-lg font-bold sm:text-xl"
            initial={{ opacity: 0, scale: 0.7, x: -10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

import { motion } from 'motion/react'
import type { StarRating } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

interface StarRowProps {
  readonly stars: StarRating
  readonly size?: 'small' | 'large'
  readonly animated?: boolean
}

export function StarRow({ stars, size = 'small', animated = false }: StarRowProps) {
  const { messages } = useI18n()
  const sizeClass = size === 'large' ? 'text-6xl sm:text-7xl' : 'text-xl'
  return (
    <div className={`flex items-center gap-1 ${sizeClass}`} role="img" aria-label={messages.common.starsLabel(stars)}>
      {[1, 2, 3].map((position) => {
        const isEarned = position <= stars
        return (
          <motion.span
            key={position}
            aria-hidden="true"
            className={isEarned ? '' : 'opacity-25 grayscale'}
            initial={animated ? { scale: 0, rotate: -45 } : false}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: animated ? 0.3 + position * 0.35 : 0, type: 'spring', stiffness: 260, damping: 12 }}
          >
            ⭐
          </motion.span>
        )
      })}
    </div>
  )
}

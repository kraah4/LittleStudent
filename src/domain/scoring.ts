import type { StarRating } from './types'

/**
 * Hvězdičky podle podílu příkladů vyřešených napoprvé. Prahy odpovídají dohodě
 * pro sadu 20 příkladů (19–20 ⇒ 3, 15–18 ⇒ 2, 10–14 ⇒ 1) a fungují i pro jiné délky sady.
 */
export function calculateStarRating(firstTryCorrectCount: number, totalCount: number): StarRating {
  if (totalCount <= 0) return 0
  const ratio = firstTryCorrectCount / totalCount
  if (ratio >= 0.95) return 3
  if (ratio >= 0.75) return 2
  if (ratio >= 0.5) return 1
  return 0
}

import type { ProfileStats } from '../storage/profileStore'
import type { LocalizedText } from './types'

export interface BadgeDefinition {
  readonly id: string
  readonly emoji: string
  readonly title: LocalizedText
  readonly description: LocalizedText
  /** Cíl a aktuální hodnota – zamčený odznáček ukazuje, kolik ještě chybí. */
  readonly target: number
  readonly measure: (stats: ProfileStats) => number
}

export interface BadgeStatus {
  readonly badge: BadgeDefinition
  readonly isEarned: boolean
  readonly current: number
}

/** Nejdelší řada po sobě jdoucích kalendářních dnů s cvičením. */
export function calculateLongestDayStreak(practiceDays: readonly string[]): number {
  const MS_PER_DAY = 86_400_000
  // Datum jako UTC půlnoc: rozdíl dvou dnů je pak vždy přesně 24 h i přes změnu letního času.
  const dayNumbers = [...new Set(practiceDays)]
    .map((day) => Date.parse(`${day}T00:00:00Z`) / MS_PER_DAY)
    .filter((dayNumber) => Number.isFinite(dayNumber))
    .sort((first, second) => first - second)
  let longest = 0
  let current = 0
  let previous: number | undefined
  for (const dayNumber of dayNumbers) {
    current = previous !== undefined && dayNumber - previous === 1 ? current + 1 : 1
    longest = Math.max(longest, current)
    previous = dayNumber
  }
  return longest
}

/**
 * Odznáčky jsou odstupňované tak, aby první přišel hned po první sadě (okamžitá radost)
 * a další byly rozložené do dnů a týdnů (důvod se vracet).
 */
export const BADGES: readonly BadgeDefinition[] = [
  {
    id: 'first-set',
    emoji: '🥇',
    title: { cs: 'První sada', en: 'First set' },
    description: { cs: 'Dokonči svou první sadu.', en: 'Finish your first set.' },
    target: 1,
    measure: (stats) => stats.completedSetCount,
  },
  {
    id: 'three-stars',
    emoji: '🌟',
    title: { cs: 'Tři hvězdy', en: 'Three stars' },
    description: { cs: 'Získej v jedné sadě 3 hvězdičky.', en: 'Get 3 stars in one set.' },
    target: 1,
    measure: (stats) => stats.threeStarSetCount,
  },
  {
    id: 'perfect-set',
    emoji: '💎',
    title: { cs: 'Bez chybičky', en: 'No mistakes' },
    description: { cs: 'Vyřeš celou sadu bez jediné chyby.', en: 'Finish a whole set without a mistake.' },
    target: 1,
    measure: (stats) => stats.perfectSetCount,
  },
  {
    id: 'streak-5',
    emoji: '🔥',
    title: { cs: '5 v řadě', en: '5 in a row' },
    description: { cs: 'Odpověz 5× za sebou správně napoprvé.', en: 'Get 5 right first time in a row.' },
    target: 5,
    measure: (stats) => stats.bestFirstTryStreak,
  },
  {
    id: 'streak-10',
    emoji: '🚀',
    title: { cs: '10 v řadě', en: '10 in a row' },
    description: { cs: 'Odpověz 10× za sebou správně napoprvé.', en: 'Get 10 right first time in a row.' },
    target: 10,
    measure: (stats) => stats.bestFirstTryStreak,
  },
  {
    id: 'fixer',
    emoji: '🎯',
    title: { cs: 'Opravář', en: 'Fixer' },
    description: { cs: 'Procvič si své chyby.', en: 'Practise your mistakes.' },
    target: 1,
    measure: (stats) => stats.completedPracticeRoundCount,
  },
  {
    id: 'problems-50',
    emoji: '✏️',
    title: { cs: '50 příkladů', en: '50 sums' },
    description: { cs: 'Správně vyřeš 50 příkladů.', en: 'Solve 50 sums correctly.' },
    target: 50,
    measure: (stats) => stats.solvedProblemCount,
  },
  {
    id: 'problems-100',
    emoji: '💯',
    title: { cs: '100 příkladů', en: '100 sums' },
    description: { cs: 'Správně vyřeš 100 příkladů.', en: 'Solve 100 sums correctly.' },
    target: 100,
    measure: (stats) => stats.solvedProblemCount,
  },
  {
    id: 'problems-500',
    emoji: '🧠',
    title: { cs: 'Počtář', en: 'Number whizz' },
    description: { cs: 'Správně vyřeš 500 příkladů.', en: 'Solve 500 sums correctly.' },
    target: 500,
    measure: (stats) => stats.solvedProblemCount,
  },
  {
    id: 'words-20',
    emoji: '👋',
    title: { cs: 'Hello!', en: 'Hello!' },
    description: { cs: 'Správně poznej 20 anglických slovíček.', en: 'Recognise 20 English words.' },
    target: 20,
    measure: (stats) => stats.correctWordCount,
  },
  {
    id: 'words-100',
    emoji: '📚',
    title: { cs: 'Slovíčkář', en: 'Word master' },
    description: { cs: 'Správně poznej 100 anglických slovíček.', en: 'Recognise 100 English words.' },
    target: 100,
    measure: (stats) => stats.correctWordCount,
  },
  {
    id: 'stars-10',
    emoji: '⭐',
    title: { cs: '10 hvězdiček', en: '10 stars' },
    description: { cs: 'Nasbírej 10 hvězdiček.', en: 'Collect 10 stars.' },
    target: 10,
    measure: (stats) => stats.totalStarsEarned,
  },
  {
    id: 'stars-30',
    emoji: '🌠',
    title: { cs: '30 hvězdiček', en: '30 stars' },
    description: { cs: 'Nasbírej 30 hvězdiček.', en: 'Collect 30 stars.' },
    target: 30,
    measure: (stats) => stats.totalStarsEarned,
  },
  {
    id: 'days-3',
    emoji: '📅',
    title: { cs: '3 dny', en: '3 days' },
    description: { cs: 'Cvič ve 3 různých dnech.', en: 'Practise on 3 different days.' },
    target: 3,
    measure: (stats) => stats.practiceDays.length,
  },
  {
    id: 'day-streak-5',
    emoji: '🗓️',
    title: { cs: '5 dní v řadě', en: '5 days in a row' },
    description: { cs: 'Cvič 5 dní po sobě.', en: 'Practise 5 days in a row.' },
    target: 5,
    measure: (stats) => calculateLongestDayStreak(stats.practiceDays),
  },
]

export function evaluateBadges(stats: ProfileStats): BadgeStatus[] {
  return BADGES.map((badge) => {
    const current = Math.min(badge.measure(stats), badge.target)
    return { badge, current, isEarned: current >= badge.target }
  })
}

/** Odznáčky získané mezi dvěma stavy statistik – pro oslavu na obrazovce výsledku. */
export function findNewlyEarnedBadges(before: ProfileStats, after: ProfileStats): BadgeDefinition[] {
  const earnedBefore = new Set(evaluateBadges(before).filter((status) => status.isEarned).map((status) => status.badge.id))
  return evaluateBadges(after)
    .filter((status) => status.isEarned && !earnedBefore.has(status.badge.id))
    .map((status) => status.badge)
}

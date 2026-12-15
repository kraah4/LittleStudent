import { shuffle, type RandomSource } from './problemGenerator'
import type { StarRating } from './types'

/**
 * Pexeso: dvojice stejných obrázků. Při otočení karty zazní anglické slovo, takže
 * dítě slovíčka slyší pořád dokola, aniž by to vnímalo jako učení.
 */
export interface MemoryCard {
  readonly cardId: string
  readonly wordId: string
}

export type MemoryPhase = 'playing' | 'mismatch' | 'finished'

export interface MemoryState {
  readonly cards: readonly MemoryCard[]
  readonly faceUpCardIds: readonly string[]
  readonly matchedWordIds: readonly string[]
  readonly moves: number
  readonly phase: MemoryPhase
}

export type MemoryAction = { readonly type: 'flipCard'; readonly cardId: string } | { readonly type: 'hideMismatch' }

/** Na telefonu se 6 dvojic (12 karet, mřížka 3 × 4) vejde bez posouvání. */
export const DEFAULT_MEMORY_PAIR_COUNT = 6

export function createMemoryDeck(
  wordIds: readonly string[],
  pairCount: number = DEFAULT_MEMORY_PAIR_COUNT,
  random: RandomSource = Math.random,
): MemoryCard[] {
  const chosenWordIds = shuffle([...new Set(wordIds)], random).slice(0, pairCount)
  if (chosenWordIds.length < 2) throw new Error('Pexeso potřebuje aspoň dvě různá slovíčka.')
  const cards = chosenWordIds.flatMap((wordId) => [
    { cardId: `${wordId}#a`, wordId },
    { cardId: `${wordId}#b`, wordId },
  ])
  return shuffle(cards, random)
}

export function createMemoryState(cards: readonly MemoryCard[]): MemoryState {
  return { cards, faceUpCardIds: [], matchedWordIds: [], moves: 0, phase: 'playing' }
}

export function getPairCount(state: MemoryState): number {
  return state.cards.length / 2
}

function findCard(state: MemoryState, cardId: string): MemoryCard | undefined {
  return state.cards.find((card) => card.cardId === cardId)
}

function flipCard(state: MemoryState, cardId: string): MemoryState {
  if (state.phase !== 'playing') return state
  const card = findCard(state, cardId)
  if (!card || state.faceUpCardIds.includes(cardId) || state.matchedWordIds.includes(card.wordId)) return state

  const faceUpCardIds = [...state.faceUpCardIds, cardId]
  if (faceUpCardIds.length < 2) return { ...state, faceUpCardIds }

  const firstCard = findCard(state, faceUpCardIds[0] as string)
  const moves = state.moves + 1
  if (firstCard?.wordId === card.wordId) {
    const matchedWordIds = [...state.matchedWordIds, card.wordId]
    const finished = matchedWordIds.length === getPairCount(state)
    return { ...state, faceUpCardIds: [], matchedWordIds, moves, phase: finished ? 'finished' : 'playing' }
  }
  // Nesprávná dvojice zůstane chvíli otočená, aby si ji dítě stihlo zapamatovat.
  return { ...state, faceUpCardIds, moves, phase: 'mismatch' }
}

export function memoryReducer(state: MemoryState, action: MemoryAction): MemoryState {
  switch (action.type) {
    case 'flipCard':
      return flipCard(state, action.cardId)
    case 'hideMismatch':
      return state.phase === 'mismatch' ? { ...state, faceUpCardIds: [], phase: 'playing' } : state
  }
}

/**
 * Hodnocení podle počtu tahů vůči počtu dvojic. Bez štěstí to nikdo nedá na minimum
 * (= počet dvojic), proto jsou prahy velkorysé: do 1,5× ⇒ 3, do 2,2× ⇒ 2, jinak 1.
 * Nula hvězd v pexesu nedává smysl – dohraná hra je vždy úspěch.
 */
export function calculateMemoryStars(moves: number, pairCount: number): StarRating {
  if (pairCount <= 0) return 0
  const ratio = moves / pairCount
  if (ratio <= 1.5) return 3
  if (ratio <= 2.2) return 2
  return 1
}

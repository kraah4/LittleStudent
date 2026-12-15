import { describe, it, expect } from 'vitest'
import {
  calculateMemoryStars,
  createMemoryDeck,
  createMemoryState,
  getPairCount,
  memoryReducer,
  type MemoryState,
} from './memoryGame'

function createSeededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WORD_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']

describe('createMemoryDeck', () => {
  it('má 2 × pairCount karet, každé slovo přesně dvakrát a unikátní cardId', () => {
    const deck = createMemoryDeck(WORD_IDS, 6, createSeededRandom(1))
    expect(deck).toHaveLength(12)
    expect(new Set(deck.map((card) => card.cardId)).size).toBe(12)
    const counts = new Map<string, number>()
    for (const card of deck) counts.set(card.wordId, (counts.get(card.wordId) ?? 0) + 1)
    expect(counts.size).toBe(6)
    expect([...counts.values()].every((count) => count === 2)).toBe(true)
  })

  it('s méně slovy než pairCount použije všechna', () => {
    expect(createMemoryDeck(['a', 'b', 'c'], 6, createSeededRandom(1))).toHaveLength(6)
  })

  it('duplicitní id slov se sloučí', () => {
    expect(createMemoryDeck(['a', 'a', 'b'], 6, createSeededRandom(1))).toHaveLength(4)
  })

  it('méně než 2 slova vyhodí chybu', () => {
    expect(() => createMemoryDeck(['a'], 6, createSeededRandom(1))).toThrow()
    expect(() => createMemoryDeck([], 6, createSeededRandom(1))).toThrow()
  })
})

describe('memoryReducer', () => {
  function newGame(): MemoryState {
    return createMemoryState(createMemoryDeck(['a', 'b', 'c'], 3, createSeededRandom(2)))
  }
  const flip = (state: MemoryState, cardId: string): MemoryState => memoryReducer(state, { type: 'flipCard', cardId })

  it('počet dvojic odpovídá počtu karet', () => {
    expect(getPairCount(newGame())).toBe(3)
  })

  it('shodná dvojice se označí jako nalezená a přičte tah', () => {
    const state = flip(flip(newGame(), 'a#a'), 'a#b')
    expect(state.matchedWordIds).toEqual(['a'])
    expect(state.moves).toBe(1)
    expect(state.faceUpCardIds).toEqual([])
    expect(state.phase).toBe('playing')
  })

  it('neshodná dvojice přepne do mismatch, další karty se ignorují do hideMismatch', () => {
    const mismatch = flip(flip(newGame(), 'a#a'), 'b#a')
    expect(mismatch.phase).toBe('mismatch')
    expect(mismatch.moves).toBe(1)
    expect(flip(mismatch, 'c#a')).toBe(mismatch)
    const hidden = memoryReducer(mismatch, { type: 'hideMismatch' })
    expect(hidden.phase).toBe('playing')
    expect(hidden.faceUpCardIds).toEqual([])
    expect(flip(hidden, 'c#a').faceUpCardIds).toEqual(['c#a'])
  })

  it('hideMismatch mimo mismatch nic nedělá', () => {
    const state = newGame()
    expect(memoryReducer(state, { type: 'hideMismatch' })).toBe(state)
  })

  it('otočení stejné karty dvakrát se ignoruje a netvoří tah', () => {
    const once = flip(newGame(), 'a#a')
    const twice = flip(once, 'a#a')
    expect(twice).toBe(once)
    expect(twice.moves).toBe(0)
  })

  it('neexistující a už nalezená karta se ignorují', () => {
    const matched = flip(flip(newGame(), 'a#a'), 'a#b')
    expect(flip(matched, 'nic')).toBe(matched)
    expect(flip(matched, 'a#a')).toBe(matched)
  })

  it('po nalezení všech dvojic je hra dokončená', () => {
    let state = newGame()
    for (const wordId of ['a', 'b', 'c']) state = flip(flip(state, `${wordId}#a`), `${wordId}#b`)
    expect(state.phase).toBe('finished')
    expect(state.moves).toBe(3)
    expect(flip(state, 'a#a')).toBe(state)
  })
})

describe('calculateMemoryStars', () => {
  it.each([
    [6, 3],
    [9, 3],
    [10, 2],
    [13, 2],
    [14, 1],
  ] as const)('6 dvojic, %i tahů => %i hvězd', (moves, stars) => {
    expect(calculateMemoryStars(moves, 6)).toBe(stars)
  })

  it('bez dvojic dává 0', () => {
    expect(calculateMemoryStars(5, 0)).toBe(0)
  })
})

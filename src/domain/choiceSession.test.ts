import { describe, it, expect } from 'vitest'
import {
  DEFAULT_CHOICE_RULES,
  MAX_CHOICE_ATTEMPTS,
  choiceReducer,
  createChoiceState,
  generateChoiceRounds,
  getCurrentRound,
  summarizeChoiceGame,
  type ChoiceRound,
  type ChoiceState,
} from './choiceSession'

/** Deterministický generátor (mulberry32), aby testy nebyly náhodně nestabilní. */
function createSeededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const WORD_IDS = ['a', 'b', 'c', 'd', 'e', 'f', 'g']

describe('generateChoiceRounds', () => {
  it('počet kol je min(maxRounds, slova × opakování)', () => {
    expect(generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(1))).toHaveLength(14)
    const many = Array.from({ length: 15 }, (_, index) => `w${index}`)
    expect(generateChoiceRounds(many, DEFAULT_CHOICE_RULES, createSeededRandom(1))).toHaveLength(20)
  })

  it('každé kolo má přesně optionCount unikátních možností z wordIds včetně cíle', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const round of generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(seed))) {
        expect(round.optionIds).toHaveLength(DEFAULT_CHOICE_RULES.optionCount)
        expect(new Set(round.optionIds).size).toBe(round.optionIds.length)
        expect(round.optionIds).toContain(round.targetId)
        expect(round.optionIds.every((optionId) => WORD_IDS.includes(optionId))).toBe(true)
      }
    }
  })

  it('stejné slovo nejde dvakrát za sebou', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const rounds = generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(seed))
      rounds.slice(1).forEach((round, index) => expect(round.targetId).not.toBe(rounds[index]?.targetId))
    }
  })

  it('každé slovo se zeptá tolikrát, kolik je opakování', () => {
    const rounds = generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(3))
    for (const wordId of WORD_IDS) {
      expect(rounds.filter((round) => round.targetId === wordId)).toHaveLength(DEFAULT_CHOICE_RULES.repetitions)
    }
  })

  it('s podmnožinou cílů se ptá jen na ně, ale možnosti jsou z celého tématu', () => {
    const targets = ['a', 'b']
    const rounds = generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(5), targets)
    expect(rounds).toHaveLength(4)
    expect(rounds.every((round) => targets.includes(round.targetId))).toBe(true)
    const usedOptions = new Set(rounds.flatMap((round) => round.optionIds))
    expect([...usedOptions].some((optionId) => !targets.includes(optionId))).toBe(true)
  })

  it('cíle mimo wordIds se ignorují', () => {
    const rounds = generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(5), ['a', 'neznámé'])
    expect(rounds.every((round) => round.targetId === 'a')).toBe(true)
  })

  it('bez použitelných cílů vyhodí chybu', () => {
    expect(() => generateChoiceRounds([], DEFAULT_CHOICE_RULES, createSeededRandom(1))).toThrow()
    expect(() => generateChoiceRounds(WORD_IDS, DEFAULT_CHOICE_RULES, createSeededRandom(1), ['x'])).toThrow()
  })

  it('s méně slovy než optionCount dá všechna dostupná', () => {
    const rounds = generateChoiceRounds(['a', 'b', 'c'], DEFAULT_CHOICE_RULES, createSeededRandom(1))
    expect(rounds.every((round) => round.optionIds.length === 3)).toBe(true)
  })
})

describe('choiceReducer', () => {
  const rounds: ChoiceRound[] = [
    { targetId: 'a', optionIds: ['a', 'b', 'c', 'd'] },
    { targetId: 'b', optionIds: ['a', 'b', 'c', 'd'] },
  ]
  const choose = (state: ChoiceState, optionId: string): ChoiceState => choiceReducer(state, { type: 'chooseOption', optionId })
  const next = (state: ChoiceState): ChoiceState => choiceReducer(state, { type: 'continueToNextRound' })

  it('správná volba napoprvé', () => {
    const state = choose(createChoiceState(rounds), 'a')
    expect(state.phase).toBe('correct')
    expect(state.outcomes).toEqual([{ targetId: 'a', solvedOnFirstTry: true, solved: true }])
    expect(state.firstTryStreak).toBe(1)
    expect(state.bestFirstTryStreak).toBe(1)
  })

  it('jedna chyba a pak správně: vyřešeno, ale ne napoprvé a řada se přeruší', () => {
    const afterFirst = next(choose(createChoiceState(rounds), 'a'))
    const retrying = choose(afterFirst, 'c')
    expect(retrying.phase).toBe('retrying')
    expect(retrying.wrongOptionIds).toEqual(['c'])
    const solved = choose(retrying, 'b')
    expect(solved.phase).toBe('correct')
    expect(solved.outcomes[1]).toEqual({ targetId: 'b', solvedOnFirstTry: false, solved: true })
    expect(solved.firstTryStreak).toBe(0)
    expect(solved.bestFirstTryStreak).toBe(1)
  })

  it('MAX_CHOICE_ATTEMPTS chybných voleb odhalí odpověď', () => {
    let state = createChoiceState(rounds)
    const wrongOptions = ['b', 'c', 'd'].slice(0, MAX_CHOICE_ATTEMPTS)
    for (const optionId of wrongOptions) state = choose(state, optionId)
    expect(state.phase).toBe('revealed')
    expect(state.outcomes).toEqual([{ targetId: 'a', solvedOnFirstTry: false, solved: false }])
  })

  it('už zvolenou chybnou možnost ani id mimo možnosti ignoruje', () => {
    const retrying = choose(createChoiceState(rounds), 'b')
    expect(choose(retrying, 'b')).toBe(retrying)
    expect(choose(retrying, 'zzz')).toBe(retrying)
  })

  it('po správné odpovědi nebo odhalení další volba nic nezmění', () => {
    const correct = choose(createChoiceState(rounds), 'a')
    expect(choose(correct, 'b')).toBe(correct)
  })

  it('continueToNextRound funguje jen po vyřešeném kole', () => {
    const initial = createChoiceState(rounds)
    expect(next(initial)).toBe(initial)
  })

  it('po posledním kole je hra dokončená a getCurrentRound zůstane na posledním kole', () => {
    let state = createChoiceState(rounds)
    state = next(choose(state, 'a'))
    expect(state.currentIndex).toBe(1)
    expect(state.wrongOptionIds).toEqual([])
    state = next(choose(state, 'b'))
    expect(state.phase).toBe('finished')
    expect(getCurrentRound(state).targetId).toBe('b')
  })

  it('prázdná hra vyhodí chybu', () => {
    expect(() => createChoiceState([])).toThrow()
  })
})

describe('summarizeChoiceGame', () => {
  it('spočítá hvězdy a slova s chybou bez duplicit', () => {
    const rounds: ChoiceRound[] = ['a', 'b', 'a', 'c'].map((targetId) => ({ targetId, optionIds: ['a', 'b', 'c', 'd'] }))
    let state = createChoiceState(rounds)
    const choose = (optionId: string): void => {
      state = choiceReducer(state, { type: 'chooseOption', optionId })
    }
    const advance = (): void => {
      state = choiceReducer(state, { type: 'continueToNextRound' })
    }
    // a: dvě chyby (odhaleno), b: správně, a: jedna chyba pak správně, c: správně.
    choose('b'); choose('c'); advance()
    choose('b'); advance()
    choose('d'); choose('a'); advance()
    choose('c'); advance()
    const summary = summarizeChoiceGame(state)
    expect(state.phase).toBe('finished')
    expect(summary.totalCount).toBe(4)
    expect(summary.firstTryCorrectCount).toBe(2)
    expect(summary.solvedCount).toBe(3)
    expect(summary.stars).toBe(1)
    expect(summary.mistakenWordIds).toEqual(['a'])
    expect(summary.bestFirstTryStreak).toBe(1)
  })

  it('všechno napoprvé dává 3 hvězdy a žádné chyby', () => {
    const rounds: ChoiceRound[] = [{ targetId: 'a', optionIds: ['a', 'b'] }]
    const state = choiceReducer(createChoiceState(rounds), { type: 'chooseOption', optionId: 'a' })
    const summary = summarizeChoiceGame(state)
    expect(summary.stars).toBe(3)
    expect(summary.mistakenWordIds).toEqual([])
  })
})

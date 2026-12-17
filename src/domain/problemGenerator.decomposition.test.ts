import { describe, it, expect } from 'vitest'
import type { ArithmeticGeneratorRules, DecompositionGeneratorRules } from './types'
import { drawFromDeck, generateExerciseProblems, listDecompositionProblems } from './problemGenerator'
import { findTopicById } from './topics'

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

const SMALL_RULES: ArithmeticGeneratorRules = { kind: 'arithmetic', operations: ['+', '-'], minNumber: 1, maxNumber: 5 }

describe('drawFromDeck', () => {
  const same = (first: number, second: number) => first === second

  it('vrátí požadovaný počet a použije všechny položky dřív, než se začnou opakovat', () => {
    const drawn = drawFromDeck([1, 2, 3, 4], 8, same, createSeededRandom(1))
    expect(drawn).toHaveLength(8)
    expect(new Set(drawn.slice(0, 4)).size).toBe(4)
  })

  it('stejná položka nejde dvakrát za sebou ani na hranici balíčků', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const drawn = drawFromDeck([1, 2, 3], 30, same, createSeededRandom(seed))
      drawn.slice(1).forEach((item, index) => expect(item).not.toBe(drawn[index]))
    }
  })

  it('s jedinou položkou ji opakuje, místo aby se zacyklil', () => {
    expect(drawFromDeck([7], 3, same)).toEqual([7, 7, 7])
  })

  it('bez položek vyhodí chybu', () => {
    expect(() => drawFromDeck([], 1, same)).toThrow()
  })
})

describe('listDecompositionProblems', () => {
  const rules: DecompositionGeneratorRules = { kind: 'decomposition', minTotal: 2, maxTotal: 5 }

  it('nemá nulové části a vše je v rozsahu celku', () => {
    for (const problem of listDecompositionProblems(rules)) {
      expect(problem.operation).toBe('-')
      expect(problem.left).toBeGreaterThanOrEqual(rules.minTotal)
      expect(problem.left).toBeLessThanOrEqual(rules.maxTotal)
      expect(problem.right).toBeGreaterThanOrEqual(1)
      expect(problem.answer).toBeGreaterThanOrEqual(1)
      expect(problem.answer).toBe(problem.left - problem.right)
      expect(problem.presentation?.kind).toBe('house')
    }
  })

  it('pro celek 2..5 dá každou známou část na obou stranách', () => {
    // 1 + 2 + 3 + 4 = 10 známých částí, každá vlevo i vpravo.
    expect(listDecompositionProblems(rules)).toHaveLength(20)
  })

  it('obsahuje obě strany známého čísla', () => {
    const sides = new Set(listDecompositionProblems(rules).map((problem) => (problem.presentation?.kind === 'house' ? problem.presentation.knownSide : undefined)))
    expect(sides).toEqual(new Set(['left', 'right']))
  })

  it('desítky a jednotky: jen 11..19, desítka vlevo nebo hledaná vpravo', () => {
    const tensRules: DecompositionGeneratorRules = { kind: 'decomposition', minTotal: 5, maxTotal: 25, tensAndUnits: true }
    const problems = listDecompositionProblems(tensRules)
    expect(new Set(problems.map((problem) => problem.left))).toEqual(new Set([11, 12, 13, 14, 15, 16, 17, 18, 19]))
    for (const problem of problems) {
      expect(problem.answer).toBe(problem.left - problem.right)
      if (problem.presentation?.kind === 'house' && problem.presentation.knownSide === 'left') {
        expect(problem.right).toBe(10)
        expect(problem.answer).toBe(problem.left - 10)
      } else {
        expect(problem.answer).toBe(10)
        expect(problem.right).toBe(problem.left - 10)
      }
    }
    expect(problems).toHaveLength(18)
  })
})

describe('generateExerciseProblems', () => {
  it('aritmetická pravidla předá generátoru příkladů', () => {
    const problems = generateExerciseProblems(SMALL_RULES, 10, createSeededRandom(2))
    expect(problems).toHaveLength(10)
    for (const problem of problems) {
      expect(problem.presentation).toBeUndefined()
      expect(problem.answer).toBe(problem.operation === '+' ? problem.left + problem.right : problem.left - problem.right)
    }
  })

  // it.fails: drawFromDeck při zbytku balíčku jen se stejným celkem vybere duplicitu (viz report).
  it('rozklad vrací požadovaný počet domečků a nikdy nejde stejný celek dvakrát za sebou', () => {
    const rules: DecompositionGeneratorRules = { kind: 'decomposition', minTotal: 2, maxTotal: 5 }
    for (let seed = 1; seed <= 50; seed++) {
      const problems = generateExerciseProblems(rules, 25, createSeededRandom(seed))
      expect(problems).toHaveLength(25)
      problems.forEach((problem, index) => {
        expect(problem.presentation?.kind).toBe('house')
        expect(problem.answer).toBe(problem.left - problem.right)
        if (index > 0) expect(problem.left).not.toBe(problems[index - 1]?.left)
      })
    }
  })

  it('pravidla bez rozkladů vyhodí chybu', () => {
    expect(() => generateExerciseProblems({ kind: 'decomposition', minTotal: 1, maxTotal: 1 }, 3)).toThrow()
  })

  it.each([
    ['decompose-5', 2, 5],
    ['decompose-10', 6, 10],
    ['decompose-tens', 11, 19],
  ])('téma %s generuje domečky s celkem v rozsahu %i..%i a oběma stranami', (topicId, minTotal, maxTotal) => {
    const topic = findTopicById(topicId)
    if (topic?.kind !== 'arithmetic' || topic.rules.kind !== 'decomposition') throw new Error('Čekal se rozklad.')
    const problems = generateExerciseProblems(topic.rules, 60, createSeededRandom(5))
    expect(problems).toHaveLength(60)
    for (const problem of problems) {
      expect(problem.left).toBeGreaterThanOrEqual(minTotal)
      expect(problem.left).toBeLessThanOrEqual(maxTotal)
      expect(problem.right).toBeGreaterThanOrEqual(1)
      expect(problem.answer).toBeGreaterThanOrEqual(1)
      expect(problem.answer).toBe(problem.left - problem.right)
    }
    const sides = new Set(problems.map((problem) => (problem.presentation?.kind === 'house' ? problem.presentation.knownSide : undefined)))
    expect(sides).toEqual(new Set(['left', 'right']))
  })
})

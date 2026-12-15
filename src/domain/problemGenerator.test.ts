import { describe, it, expect } from 'vitest'
import type { ArithmeticGeneratorRules, ArithmeticProblem } from './types'
import { crossesTen, generateProblemSet, isSameProblem, listAllowedProblems } from './problemGenerator'
import { findTopicById } from './topics'

const SMALL_RULES: ArithmeticGeneratorRules = { kind: 'arithmetic', operations: ['+', '-'], minNumber: 1, maxNumber: 5 }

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

function expectValid(problem: ArithmeticProblem, rules: ArithmeticGeneratorRules): void {
  const expected = problem.operation === '+' ? problem.left + problem.right : problem.left - problem.right
  expect(problem.answer).toBe(expected)
  for (const value of [problem.left, problem.right, problem.answer]) {
    expect(value).toBeGreaterThanOrEqual(rules.minNumber)
    expect(value).toBeLessThanOrEqual(rules.maxNumber)
  }
}

describe('listAllowedProblems', () => {
  it('pro 1..5 vrátí přesně 20 příkladů (10 sčítání a 10 odčítání)', () => {
    const problems = listAllowedProblems(SMALL_RULES)
    expect(problems).toHaveLength(20)
    expect(problems.filter((problem) => problem.operation === '+')).toHaveLength(10)
    expect(problems.filter((problem) => problem.operation === '-')).toHaveLength(10)
  })

  it('všechny operandy i výsledky jsou v rozsahu a výsledky jsou správně', () => {
    for (const problem of listAllowedProblems(SMALL_RULES)) expectValid(problem, SMALL_RULES)
  })

  it('neobsahuje duplicity', () => {
    const keys = listAllowedProblems(SMALL_RULES).map((p) => `${p.left}${p.operation}${p.right}`)
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('respektuje jen jednu povolenou operaci', () => {
    const problems = listAllowedProblems({ ...SMALL_RULES, operations: ['+'] })
    expect(problems).toHaveLength(10)
    expect(problems.every((problem) => problem.operation === '+')).toBe(true)
  })

  it('vrátí prázdný seznam, když pravidla nic nepřipouštějí', () => {
    expect(listAllowedProblems({ ...SMALL_RULES, operations: [] })).toEqual([])
    expect(listAllowedProblems({ ...SMALL_RULES, minNumber: 5, maxNumber: 1 })).toEqual([])
  })
})

describe('generateProblemSet', () => {
  it.each([20, 50])('vrátí požadovaný počet příkladů (%i)', (count) => {
    const problems = generateProblemSet(SMALL_RULES, count, createSeededRandom(1))
    expect(problems).toHaveLength(count)
    for (const problem of problems) expectValid(problem, SMALL_RULES)
  })

  it('nikdy nezadá stejný příklad dvakrát po sobě (různá semínka, i přes hranici balíčku)', () => {
    for (let seed = 1; seed <= 200; seed++) {
      const problems = generateProblemSet(SMALL_RULES, 50, createSeededRandom(seed))
      for (let index = 1; index < problems.length; index++) {
        expect(isSameProblem(problems[index - 1] as ArithmeticProblem, problems[index] as ArithmeticProblem)).toBe(false)
      }
    }
  })

  it('nezadá stejný příklad po sobě ani při velmi malém balíčku', () => {
    const tinyRules: ArithmeticGeneratorRules = { kind: 'arithmetic', operations: ['+'], minNumber: 1, maxNumber: 2 }
    // Povolený je jediný příklad 1+1, opakování je tedy nevyhnutelné a nesmí způsobit zacyklení.
    expect(generateProblemSet(tinyRules, 5, createSeededRandom(3))).toHaveLength(5)
    const twoProblemRules: ArithmeticGeneratorRules = { kind: 'arithmetic', operations: ['+', '-'], minNumber: 1, maxNumber: 2 }
    const problems = generateProblemSet(twoProblemRules, 30, createSeededRandom(4))
    for (let index = 1; index < problems.length; index++) {
      expect(isSameProblem(problems[index - 1] as ArithmeticProblem, problems[index] as ArithmeticProblem)).toBe(false)
    }
  })

  it('je deterministický při stejném semínku', () => {
    const first = generateProblemSet(SMALL_RULES, 20, createSeededRandom(42))
    const second = generateProblemSet(SMALL_RULES, 20, createSeededRandom(42))
    expect(second).toEqual(first)
  })

  it('různá semínka dávají (obvykle) různé pořadí', () => {
    const first = generateProblemSet(SMALL_RULES, 20, createSeededRandom(1))
    const second = generateProblemSet(SMALL_RULES, 20, createSeededRandom(2))
    expect(second).not.toEqual(first)
  })

  it('při počtu rovném velikosti balíčku se každý příklad objeví právě jednou', () => {
    const problems = generateProblemSet(SMALL_RULES, 20, createSeededRandom(7))
    const keys = problems.map((p) => `${p.left}${p.operation}${p.right}`)
    expect(new Set(keys).size).toBe(20)
  })

  it('vrátí prázdnou sadu pro nulový počet', () => {
    expect(generateProblemSet(SMALL_RULES, 0, createSeededRandom(1))).toEqual([])
  })

  it('vyhodí chybu, když pravidla nepřipouštějí žádný příklad', () => {
    expect(() => generateProblemSet({ ...SMALL_RULES, operations: [] }, 5)).toThrow()
  })
})

describe('crossesTen', () => {
  it.each([
    [8, '+', 5, true],
    [15, '+', 4, false],
    [12, '+', 8, false],
    [13, '-', 5, true],
    [17, '-', 4, false],
    [20, '-', 5, true],
  ] as const)('%i %s %i => %s', (left, operation, right, expected) => {
    expect(crossesTen(left, operation, right)).toBe(expected)
  })
})

describe('matematická témata do 20', () => {
  function arithmeticRulesOf(topicId: string): ArithmeticGeneratorRules {
    const topic = findTopicById(topicId)
    if (topic?.kind !== 'arithmetic' || topic.rules.kind !== 'arithmetic') throw new Error(`Téma ${topicId} není sčítání a odčítání.`)
    return topic.rules
  }

  const topicIds = ['add-sub-5', 'add-sub-10', 'add-sub-20-no-crossing', 'add-sub-20-crossing']

  it.each(topicIds)('%s má neprázdnou zásobu příkladů a platné příklady v rozsahu', (topicId) => {
    const rules = arithmeticRulesOf(topicId)
    const problems = listAllowedProblems(rules)
    expect(problems.length).toBeGreaterThan(0)
    for (const problem of problems) {
      expectValid(problem, rules)
      expect(problem.left).toBeGreaterThanOrEqual(rules.minNumber)
      expect(problem.right).toBeLessThanOrEqual(rules.maxNumber)
    }
  })

  it.each(topicIds)('%s: generateProblemSet vytvoří 20 příkladů', (topicId) => {
    const rules = arithmeticRulesOf(topicId)
    const set = generateProblemSet(rules, 20, createSeededRandom(7))
    expect(set).toHaveLength(20)
    set.forEach((problem) => expectValid(problem, rules))
  })

  it('téma bez přechodu přes desítku nepřipouští přechod a vyžaduje druhou desítku', () => {
    const problems = listAllowedProblems(arithmeticRulesOf('add-sub-20-no-crossing'))
    for (const problem of problems) {
      expect(crossesTen(problem.left, problem.operation, problem.right)).toBe(false)
      expect(Math.max(problem.left, problem.right, problem.answer)).toBeGreaterThan(10)
    }
  })

  it('téma s přechodem přes desítku připouští jen příklady s přechodem a druhou desítkou', () => {
    const problems = listAllowedProblems(arithmeticRulesOf('add-sub-20-crossing'))
    for (const problem of problems) {
      expect(crossesTen(problem.left, problem.operation, problem.right)).toBe(true)
      expect(Math.max(problem.left, problem.right, problem.answer)).toBeGreaterThan(10)
    }
  })

  it('obě témata do 20 se nepřekrývají', () => {
    const key = (problem: ArithmeticProblem): string => `${problem.left}${problem.operation}${problem.right}`
    const noCrossing = new Set(listAllowedProblems(arithmeticRulesOf('add-sub-20-no-crossing')).map(key))
    const overlap = listAllowedProblems(arithmeticRulesOf('add-sub-20-crossing')).filter((problem) => noCrossing.has(key(problem)))
    expect(overlap).toEqual([])
  })
})

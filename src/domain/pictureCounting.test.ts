import { describe, it, expect } from 'vitest'
import { describeRevealedAnswer } from './feedback'
import { describeProblemQuestion } from './numberWords'
import { COUNTING_OBJECTS, countingObjectName, generatePictureProblems, listPictureProblems } from './pictureCounting'
import type { ArithmeticProblem, PictureGeneratorRules, PictureMode } from './types'

const rules = (mode: PictureMode, minNumber: number, maxNumber: number): PictureGeneratorRules => ({ kind: 'pictures', mode, minNumber, maxNumber })

/** Deterministický zdroj náhody, aby testy nebyly náhodně zelené. */
function seededRandom(seed = 7): () => number {
  let state = seed
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

describe('listPictureProblems', () => {
  it('schované: vždy aspoň jeden pod hrnkem a aspoň jeden vidět', () => {
    for (const problem of listPictureProblems(rules('hidden', 3, 10))) {
      expect(problem.right).toBeGreaterThanOrEqual(1)
      expect(problem.answer).toBeGreaterThanOrEqual(1)
      expect(problem.left - problem.right).toBe(problem.answer)
    }
  })

  it('skupinky: obě skupinky neprázdné a součet v rozsahu', () => {
    for (const problem of listPictureProblems(rules('groups', 2, 10))) {
      expect(Math.min(problem.left, problem.right)).toBeGreaterThanOrEqual(1)
      expect(problem.left + problem.right).toBe(problem.answer)
      expect(problem.answer).toBeLessThanOrEqual(10)
    }
  })

  it('smíchané: počet nechává místo aspoň pro jeden rušivý předmět', () => {
    expect(Math.max(...listPictureProblems(rules('count-mixed', 1, 10)).map((problem) => problem.answer))).toBe(9)
  })
})

describe('generatePictureProblems', () => {
  it('počítání: obrázků je přesně tolik, kolik je výsledek', () => {
    for (const problem of generatePictureProblems(rules('count', 1, 10), 30, seededRandom())) {
      expect(problem.presentation?.kind).toBe('count')
      if (problem.presentation?.kind === 'count') expect(problem.presentation.items).toHaveLength(problem.answer)
    }
  })

  it('smíchané: hledaných je tolik jako výsledek, celkem nejvýš 10 a aspoň jeden jiný druh', () => {
    for (const problem of generatePictureProblems(rules('count-mixed', 1, 9), 30, seededRandom(3))) {
      if (problem.presentation?.kind !== 'count') throw new Error('Čekal jsem počítání.')
      const { items, objectId } = problem.presentation
      expect(items.filter((item) => item === objectId)).toHaveLength(problem.answer)
      expect(items.length).toBeGreaterThan(problem.answer)
      expect(items.length).toBeLessThanOrEqual(10)
      expect(new Set(items).size).toBe(2)
    }
  })

  it('stejný výsledek se neopakuje dvakrát za sebou', () => {
    const problems = generatePictureProblems(rules('tally', 1, 15), 20, seededRandom(11))
    for (let index = 1; index < problems.length; index++) {
      expect(problems[index]?.answer).not.toBe(problems[index - 1]?.answer)
    }
  })
})

describe('texty obrázkových úloh', () => {
  const hidden = (total: number, visible: number): ArithmeticProblem => ({
    left: total,
    operation: '-',
    right: visible,
    answer: total - visible,
    presentation: { kind: 'hidden', objectId: '🍓' },
  })

  it('pod hrnkem: tvar slovesa i podstatného jména podle počtu', () => {
    expect(describeProblemQuestion(hidden(3, 1), 'cs')).toBe('Celkem jsou tu tři jahody. Kolik jich je pod hrnkem?')
    expect(describeProblemQuestion(hidden(6, 2), 'cs')).toBe('Celkem je tu šest jahod. Kolik jich je pod hrnkem?')
  })

  it('počítání se ptá na druh předmětu, čárky na čárky', () => {
    const count: ArithmeticProblem = { left: 4, operation: '+', right: 0, answer: 4, presentation: { kind: 'count', objectId: '🍐', items: [] } }
    expect(describeProblemQuestion(count, 'cs')).toBe('Kolik je tu hrušek?')
    expect(describeProblemQuestion(count, 'en')).toBe('How many pears are there?')
    expect(describeProblemQuestion({ left: 7, operation: '+', right: 0, answer: 7, presentation: { kind: 'tally' } }, 'cs')).toBe('Kolik je tu čárek?')
  })

  it('odhalení u počítání neříká „plus nula“', () => {
    const tally: ArithmeticProblem = { left: 7, operation: '+', right: 0, answer: 7, presentation: { kind: 'tally' } }
    expect(describeRevealedAnswer(tally, 'cs').spoken).toBe('Správně je sedm. Nevadí, příště to dáš!')
  })

  it('každý předmět má oba české tvary', () => {
    for (const object of COUNTING_OBJECTS) {
      expect(countingObjectName(object, 3, 'cs')).toBe(object.cs.few)
      expect(countingObjectName(object, 7, 'cs')).toBe(object.cs.many)
    }
  })
})

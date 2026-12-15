import { describe, it, expect } from 'vitest'
import {
  compareNumbers,
  generateComparisonQuestions,
  generateEatenPartQuestions,
  generateLetterFormQuestions,
  generatePlantPartQuestions,
  generateQuizQuestions,
  getQuizAttempts,
  toChoiceRounds,
  type ComparisonSide,
  type QuizQuestion,
} from './quiz'
import { CZECH_LETTERS, findConfusableLetters } from './letters'
import { FOODS, PLANT_PARTS, requireFood } from './plants'
import { crossesTen } from './problemGenerator'
import type { ComparisonQuizRules, LetterFormsQuizRules, QuizRules } from './types'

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

const SEEDS = Array.from({ length: 30 }, (_, index) => index + 1)

function expectUniqueWithCorrect(question: QuizQuestion, expectedLength: number): void {
  expect(question.optionIds).toHaveLength(expectedLength)
  expect(new Set(question.optionIds).size).toBe(expectedLength)
  expect(question.optionIds).toContain(question.correctOptionId)
}

function expectExpressionValid(side: ComparisonSide): void {
  if (!side.expression) return
  const { left, operation, right } = side.expression
  expect(left).toBeGreaterThanOrEqual(1)
  expect(right).toBeGreaterThanOrEqual(1)
  expect(operation === '+' ? left + right : left - right).toBe(side.value)
  expect(crossesTen(left, operation, right)).toBe(false)
}

function asComparison(question: QuizQuestion) {
  if (question.kind !== 'comparison') throw new Error('Čekalo se porovnání.')
  return question
}

describe('compareNumbers', () => {
  it('vrací správné znaménko', () => {
    expect(compareNumbers(3, 5)).toBe('<')
    expect(compareNumbers(5, 3)).toBe('>')
    expect(compareNumbers(4, 4)).toBe('=')
  })
})

describe('generateComparisonQuestions', () => {
  const simple: ComparisonQuizRules = { kind: 'comparison', minNumber: 1, maxNumber: 10 }
  const hard: ComparisonQuizRules = { kind: 'comparison', minNumber: 10, maxNumber: 20, withExpressions: true }

  it('znaménko odpovídá hodnotám a hodnoty jsou v rozsahu', () => {
    for (const rules of [simple, hard]) {
      for (const seed of SEEDS) {
        const questions = generateComparisonQuestions(rules, 20, createSeededRandom(seed))
        expect(questions).toHaveLength(20)
        for (const question of questions.map(asComparison)) {
          expect(question.correctOptionId).toBe(compareNumbers(question.left.value, question.right.value))
          for (const side of [question.left, question.right]) {
            expect(side.value).toBeGreaterThanOrEqual(rules.minNumber)
            expect(side.value).toBeLessThanOrEqual(rules.maxNumber)
          }
          expect(question.optionIds).toEqual(['<', '=', '>'])
        }
      }
    }
  })

  it('příklady mají správný výsledek, operandy aspoň 1 a nepřecházejí desítku', () => {
    for (const seed of SEEDS) {
      for (const question of generateComparisonQuestions(hard, 20, createSeededRandom(seed)).map(asComparison)) {
        expectExpressionValid(question.left)
        expectExpressionValid(question.right)
      }
    }
  })

  it('withExpressions dává příklad jen do lichých otázek', () => {
    let oddWithExpression = 0
    for (const seed of SEEDS) {
      generateComparisonQuestions(hard, 20, createSeededRandom(seed))
        .map(asComparison)
        .forEach((question, index) => {
          const hasExpression = question.left.expression !== undefined || question.right.expression !== undefined
          if (index % 2 === 0) expect(hasExpression).toBe(false)
          else if (hasExpression) oddWithExpression++
        })
    }
    expect(oddWithExpression).toBeGreaterThan(0)
  })

  it('bez withExpressions nejsou žádné příklady', () => {
    for (const question of generateComparisonQuestions(simple, 20, createSeededRandom(3)).map(asComparison)) {
      expect(question.left.expression).toBeUndefined()
      expect(question.right.expression).toBeUndefined()
    }
  })

  it('showAsObjects nastaví objectEmoji, jinak zůstane prázdné', () => {
    for (const question of generateComparisonQuestions({ ...simple, showAsObjects: true }, 10, createSeededRandom(1)).map(asComparison)) {
      expect(question.objectEmoji).toBeTruthy()
    }
    for (const question of generateComparisonQuestions(simple, 10, createSeededRandom(1)).map(asComparison)) {
      expect(question.objectEmoji).toBeUndefined()
    }
  })

  it('rovnítko je v dlouhé sadě zhruba v pětině otázek', () => {
    const questions = generateComparisonQuestions(simple, 200, createSeededRandom(7))
    const equalCount = questions.filter((question) => question.correctOptionId === '=').length
    expect(equalCount).toBeGreaterThanOrEqual(30)
    expect(equalCount).toBeLessThanOrEqual(50)
  })
})

describe('generatePlantPartQuestions', () => {
  it('má 4 unikátní možnosti včetně správné', () => {
    for (const seed of SEEDS) {
      const questions = generatePlantPartQuestions(15, createSeededRandom(seed))
      expect(questions).toHaveLength(15)
      for (const question of questions) {
        expect(question.kind).toBe('plant-part')
        expectUniqueWithCorrect(question, 4)
        for (const option of question.optionIds) expect(PLANT_PARTS).toContain(option)
      }
    }
  })

  it('stejná část nejde dvakrát za sebou', () => {
    const questions = generatePlantPartQuestions(40, createSeededRandom(4))
    questions.slice(1).forEach((question, index) => expect(question.correctOptionId).not.toBe(questions[index]?.correctOptionId))
  })
})

describe('generateEatenPartQuestions', () => {
  it('správná část odpovídá jedené části potraviny a možnosti jsou 4 unikátní', () => {
    for (const seed of SEEDS) {
      for (const question of generateEatenPartQuestions(20, createSeededRandom(seed))) {
        if (question.kind !== 'eaten-part') throw new Error('Čekalo se jídlo.')
        expect(requireFood(question.foodId).eatenPart).toBe(question.correctOptionId)
        expectUniqueWithCorrect(question, 4)
      }
    }
  })

  // it.fails: zdroj to dnes porušuje (kedluben/brokolice jsou jediné potraviny své části a EATEN_PART_DECK může dát stejnou část po sobě na hranici balíčků).
  it('stejná potravina nejde dvakrát za sebou', () => {
    for (const seed of SEEDS) {
      const foodIds = generateEatenPartQuestions(30, createSeededRandom(seed)).map((question) =>
        question.kind === 'eaten-part' ? question.foodId : '',
      )
      foodIds.slice(1).forEach((foodId, index) => expect(foodId).not.toBe(foodIds[index]))
    }
  })

  it('používá jen známé potraviny', () => {
    for (const question of generateEatenPartQuestions(20, createSeededRandom(2))) {
      if (question.kind !== 'eaten-part') throw new Error('Čekalo se jídlo.')
      expect(FOODS.map((food) => food.id)).toContain(question.foodId)
    }
  })
})

describe('generateLetterFormQuestions', () => {
  const rules: LetterFormsQuizRules = {
    kind: 'letter-forms',
    formPairs: [
      ['print-lower', 'print-upper'],
      ['print-upper', 'script-lower'],
    ],
  }

  it('má 4 unikátní písmena z CZECH_LETTERS včetně správného', () => {
    for (const seed of SEEDS) {
      for (const question of generateLetterFormQuestions(rules, 20, createSeededRandom(seed))) {
        expectUniqueWithCorrect(question, 4)
        for (const option of question.optionIds) expect(CZECH_LETTERS).toContain(option)
      }
    }
  })

  it('tvary pocházejí z formPairs v obou směrech a liší se', () => {
    const seenDirections = new Set<string>()
    for (const seed of SEEDS) {
      for (const question of generateLetterFormQuestions(rules, 20, createSeededRandom(seed))) {
        if (question.kind !== 'letter-forms') throw new Error('Čekalo se písmeno.')
        expect(question.shownForm).not.toBe(question.askedForm)
        const inPairs = rules.formPairs.some(
          ([first, second]) =>
            (first === question.shownForm && second === question.askedForm) ||
            (second === question.shownForm && first === question.askedForm),
        )
        expect(inPairs).toBe(true)
        seenDirections.add(`${question.shownForm}>${question.askedForm}`)
      }
    }
    expect(seenDirections.has('print-lower>print-upper')).toBe(true)
    expect(seenDirections.has('print-upper>print-lower')).toBe(true)
  })

  it('mezi možnostmi je aspoň jedno zaměnitelné písmeno, pokud existuje', () => {
    for (const seed of SEEDS) {
      for (const question of generateLetterFormQuestions(rules, 20, createSeededRandom(seed))) {
        const confusable = findConfusableLetters(question.correctOptionId)
        if (confusable.length === 0) continue
        expect(question.optionIds.some((option) => confusable.includes(option))).toBe(true)
      }
    }
  })

  it('stejné písmeno nejde dvakrát za sebou', () => {
    const questions = generateLetterFormQuestions(rules, 60, createSeededRandom(9))
    questions.slice(1).forEach((question, index) => expect(question.correctOptionId).not.toBe(questions[index]?.correctOptionId))
  })

  it('bez dvojic tvarů vyhodí chybu', () => {
    expect(() => generateLetterFormQuestions({ kind: 'letter-forms', formPairs: [] }, 3)).toThrow()
  })
})

describe('generateQuizQuestions, toChoiceRounds a getQuizAttempts', () => {
  const allRules: QuizRules[] = [
    { kind: 'comparison', minNumber: 1, maxNumber: 10 },
    { kind: 'plant-parts' },
    { kind: 'eaten-part' },
    { kind: 'letter-forms', formPairs: [['print-lower', 'print-upper']] },
  ]

  it.each(allRules.map((rules) => [rules.kind, rules] as const))('%s: vrátí požadovaný počet otázek správného druhu', (kind, rules) => {
    const questions = generateQuizQuestions(rules, 7, createSeededRandom(1))
    expect(questions).toHaveLength(7)
    for (const question of questions) expect(kind.startsWith(question.kind)).toBe(true)
  })

  it('toChoiceRounds přenese správnou odpověď a možnosti', () => {
    const questions = generateQuizQuestions({ kind: 'plant-parts' }, 5, createSeededRandom(1))
    const rounds = toChoiceRounds(questions)
    expect(rounds).toHaveLength(5)
    rounds.forEach((round, index) => {
      expect(round.targetId).toBe(questions[index]?.correctOptionId)
      expect(round.optionIds).toEqual(questions[index]?.optionIds)
    })
  })

  it('porovnávání má jeden pokus, ostatní dva', () => {
    expect(getQuizAttempts({ kind: 'comparison', minNumber: 1, maxNumber: 10 })).toBe(1)
    expect(getQuizAttempts({ kind: 'plant-parts' })).toBe(2)
    expect(getQuizAttempts({ kind: 'eaten-part' })).toBe(2)
    expect(getQuizAttempts({ kind: 'letter-forms', formPairs: [['print-lower', 'print-upper']] })).toBe(2)
  })
})

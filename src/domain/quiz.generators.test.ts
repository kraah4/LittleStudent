import { describe, it, expect } from 'vitest'
import {
  generatePedestrianQuestions,
  generateQuizQuestions,
  generateTreeFruitQuestions,
  generateTreeGroupQuestions,
  generateTreeNameQuestions,
  generateTreePartQuestions,
  getQuizAttempts,
  type QuizQuestion,
} from './quiz'
import { PEDESTRIAN_QUESTIONS } from './pedestrian'
import { TREE_GROUPS, TREE_SPECIES } from './trees'
import type { QuizRules } from './types'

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

const SEEDS = Array.from({ length: 200 }, (_, index) => index + 1)
const COUNT = 15

function expectOptionsValid(question: QuizQuestion): void {
  const ids: readonly string[] = question.optionIds
  expect(new Set(ids).size).toBe(ids.length)
  expect(ids).toContain(question.correctOptionId)
}

function groupOf(speciesId: string): string | undefined {
  return TREE_SPECIES.find((species) => species.id === speciesId)?.group
}

describe('generateTreePartQuestions', () => {
  it('nezadá stejnou část dvakrát za sebou a možnosti obsahují správnou odpověď', () => {
    for (const seed of SEEDS) {
      const questions = generateTreePartQuestions(COUNT, createSeededRandom(seed))
      expect(questions).toHaveLength(COUNT)
      questions.forEach((question, index) => {
        expect(question.kind).toBe('tree-part')
        expect(question.optionIds).toHaveLength(4)
        expectOptionsValid(question)
        if (index > 0) expect(question.correctOptionId).not.toBe(questions[index - 1]?.correctOptionId)
      })
    }
  })
})

describe('generateTreeGroupQuestions', () => {
  it('nabízí vždy všechny tři skupiny a správná odpověď odpovídá druhu', () => {
    for (const seed of SEEDS) {
      const questions = generateTreeGroupQuestions(COUNT, createSeededRandom(seed))
      let previousSpecies: string | undefined
      for (const question of questions) {
        if (question.kind !== 'tree-group') throw new Error('Čekala se skupina.')
        expect([...question.optionIds].sort()).toEqual([...TREE_GROUPS].sort())
        expect(question.correctOptionId).toBe(groupOf(question.speciesId))
        expect(question.speciesId).not.toBe(previousSpecies)
        previousSpecies = question.speciesId
      }
    }
  })
})

describe('generateTreeFruitQuestions', () => {
  it('střídá směr, správná odpověď je druh a v možnostech je chyták z téže skupiny', () => {
    for (const seed of SEEDS) {
      const questions = generateTreeFruitQuestions(COUNT, createSeededRandom(seed))
      let previousSpecies: string | undefined
      questions.forEach((question, index) => {
        if (question.kind !== 'tree-fruit') throw new Error('Čekal se plod.')
        expect(question.direction).toBe(index % 2 === 0 ? 'fruit-to-tree' : 'tree-to-fruit')
        expect(question.correctOptionId).toBe(question.speciesId)
        expect(question.optionIds).toHaveLength(4)
        expectOptionsValid(question)
        const sameGroup = question.optionIds.filter((id) => id !== question.speciesId && groupOf(id) === groupOf(question.speciesId))
        expect(sameGroup.length).toBeGreaterThanOrEqual(1)
        expect(question.speciesId).not.toBe(previousSpecies)
        previousSpecies = question.speciesId
      })
    }
  })
})

describe('generateTreeNameQuestions', () => {
  it('střídá strom a list a nezadá stejný druh dvakrát za sebou', () => {
    for (const seed of SEEDS) {
      const questions = generateTreeNameQuestions(COUNT, createSeededRandom(seed))
      questions.forEach((question, index) => {
        if (question.kind !== 'tree-name') throw new Error('Čekal se název stromu.')
        expect(question.photoKind).toBe(index % 2 === 0 ? 'tree' : 'leaf')
        expect(question.optionIds).toHaveLength(4)
        expectOptionsValid(question)
        if (index > 0) expect(question.correctOptionId).not.toBe(questions[index - 1]?.correctOptionId)
      })
    }
  })

  it('mezi možnostmi jsou i druhy ze stejné skupiny jako správný', () => {
    for (const seed of SEEDS) {
      for (const question of generateTreeNameQuestions(COUNT, createSeededRandom(seed))) {
        const sameGroup = question.optionIds.filter(
          (id) => id !== question.correctOptionId && groupOf(id) === groupOf(question.correctOptionId),
        )
        expect(sameGroup.length).toBeGreaterThanOrEqual(1)
      }
    }
  })
})

describe('generatePedestrianQuestions', () => {
  it('možnosti jsou stejné jako v datech otázky, jen zamíchané, a správná je mezi nimi', () => {
    for (const seed of SEEDS) {
      const questions = generatePedestrianQuestions(COUNT, createSeededRandom(seed))
      let previousId: string | undefined
      for (const question of questions) {
        if (question.kind !== 'pedestrian') throw new Error('Čekal se chodec.')
        const source = PEDESTRIAN_QUESTIONS.find((candidate) => candidate.id === question.questionId)
        expect(source).toBeDefined()
        expect([...question.optionIds].sort()).toEqual([...(source?.optionIds ?? [])].sort())
        expect(question.correctOptionId).toBe(source?.correctOptionId)
        expectOptionsValid(question)
        expect(question.questionId).not.toBe(previousId)
        previousId = question.questionId
      }
    }
  })

  it('v jednom kole se otázky neopakují, dokud nejsou vyčerpané všechny', () => {
    const questions = generatePedestrianQuestions(PEDESTRIAN_QUESTIONS.length, createSeededRandom(5))
    const ids = questions.map((question) => (question.kind === 'pedestrian' ? question.questionId : ''))
    expect(new Set(ids).size).toBe(PEDESTRIAN_QUESTIONS.length)
  })
})

describe('generateQuizQuestions (nové druhy)', () => {
  const cases: readonly { rules: QuizRules; kind: QuizQuestion['kind'] }[] = [
    { rules: { kind: 'latin-grid', size: 3, symbolSet: 'shapes' }, kind: 'latin-grid' },
    { rules: { kind: 'latin-grid', size: 4, symbolSet: 'arrows' }, kind: 'latin-grid' },
    { rules: { kind: 'sequence', level: 'easy' }, kind: 'sequence' },
    { rules: { kind: 'sequence', level: 'harder' }, kind: 'sequence' },
    { rules: { kind: 'shadow' }, kind: 'shadow' },
    { rules: { kind: 'circle-quarter' }, kind: 'circle-quarter' },
    { rules: { kind: 'tree-parts' }, kind: 'tree-part' },
    { rules: { kind: 'tree-groups' }, kind: 'tree-group' },
    { rules: { kind: 'tree-fruit' }, kind: 'tree-fruit' },
    { rules: { kind: 'tree-names' }, kind: 'tree-name' },
    { rules: { kind: 'pedestrian' }, kind: 'pedestrian' },
  ]

  for (const { rules, kind } of cases) {
    it(`${rules.kind}: vygeneruje požadovaný počet otázek druhu ${kind} s platnými možnostmi`, () => {
      for (const seed of SEEDS) {
        const questions = generateQuizQuestions(rules, 10, createSeededRandom(seed))
        expect(questions).toHaveLength(10)
        for (const question of questions) {
          expect(question.kind).toBe(kind)
          expectOptionsValid(question)
        }
      }
    })
  }

  it('latin-grid: počet id možností odpovídá možnostem v datech mřížky', () => {
    const [question] = generateQuizQuestions({ kind: 'latin-grid', size: 3, symbolSet: 'shapes' }, 1, createSeededRandom(1))
    if (question?.kind !== 'latin-grid') throw new Error('Čekala se mřížka.')
    expect(question.optionIds).toHaveLength(question.grid.options.length)
  })
})

describe('getQuizAttempts', () => {
  it('porovnávání a skupiny stromů mají jeden pokus, protože mají jen 3 možnosti', () => {
    expect(getQuizAttempts({ kind: 'comparison', minNumber: 1, maxNumber: 10, withExpressions: false, showAsObjects: false })).toBe(1)
    expect(getQuizAttempts({ kind: 'tree-groups' })).toBe(1)
  })

  it('ostatní druhy mají dva pokusy', () => {
    const others: readonly QuizRules[] = [
      { kind: 'plant-parts' },
      { kind: 'eaten-part' },
      { kind: 'latin-grid', size: 3, symbolSet: 'shapes' },
      { kind: 'sequence', level: 'easy' },
      { kind: 'shadow' },
      { kind: 'circle-quarter' },
      { kind: 'tree-parts' },
      { kind: 'tree-fruit' },
      { kind: 'tree-names' },
      { kind: 'pedestrian' },
    ]
    for (const rules of others) expect(getQuizAttempts(rules)).toBe(2)
  })
})

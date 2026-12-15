import { describe, it, expect } from 'vitest'
import { describeQuizQuestion, describeRevealedQuizAnswer } from './quizFeedback'
import { generateQuizQuestions, type QuizQuestion } from './quiz'
import { TREE_PARTS } from './trees'
import type { AppLanguage, QuizRules, TreePart } from './types'

const LANGUAGES: readonly AppLanguage[] = ['cs', 'en']

function createSeededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const RULES: readonly QuizRules[] = [
  { kind: 'latin-grid', size: 3, symbolSet: 'shapes' },
  { kind: 'sequence', level: 'easy' },
  { kind: 'shadow' },
  { kind: 'circle-quarter' },
  { kind: 'tree-parts' },
  { kind: 'tree-groups' },
  { kind: 'tree-fruit' },
  { kind: 'tree-names' },
  { kind: 'pedestrian' },
]

// 30 otázek na druh pokryje oba směry plodů, oba druhy fotek i oba směry stínu.
const QUESTIONS: readonly QuizQuestion[] = RULES.flatMap((rules) => generateQuizQuestions(rules, 30, createSeededRandom(11)))

function treePart(part: TreePart): QuizQuestion {
  return { kind: 'tree-part', optionIds: TREE_PARTS, correctOptionId: part }
}

describe('describeQuizQuestion (nové druhy)', () => {
  it('vrací neprázdný text bez "undefined" v obou jazycích', () => {
    for (const question of QUESTIONS) {
      for (const language of LANGUAGES) {
        const text = describeQuizQuestion(question, language)
        expect(text.trim().length).toBeGreaterThan(0)
        expect(text).not.toContain('undefined')
      }
    }
  })

  it('česky používá jednotné číslo u kmene a koruny, množné u ostatních částí', () => {
    expect(describeQuizQuestion(treePart('trunk'), 'cs')).toBe('Kde je kmen?')
    expect(describeQuizQuestion(treePart('crown'), 'cs')).toBe('Kde je koruna?')
    expect(describeQuizQuestion(treePart('roots'), 'cs')).toBe('Kde jsou kořeny?')
    for (const part of ['branches', 'leaves', 'fruit'] as const) {
      expect(describeQuizQuestion(treePart(part), 'cs')).toMatch(/^Kde jsou /)
    }
  })

  it('anglicky používá is / are podle čísla', () => {
    expect(describeQuizQuestion(treePart('trunk'), 'en')).toBe('Where is the trunk?')
    expect(describeQuizQuestion(treePart('roots'), 'en')).toBe('Where are the roots?')
  })

  it('stín se ptá jinak podle toho, co se ukazuje', () => {
    const shadow = (shownAs: 'shadow' | 'picture'): QuizQuestion => ({
      kind: 'shadow',
      shadow: { shownAs, emoji: '🐈', options: ['🐈', '🐕'] },
      optionIds: ['🐈', '🐕'],
      correctOptionId: '🐈',
    })
    expect(describeQuizQuestion(shadow('shadow'), 'cs')).not.toBe(describeQuizQuestion(shadow('picture'), 'cs'))
  })
})

describe('describeRevealedQuizAnswer (nové druhy)', () => {
  it('vrací neprázdný text i mluvené znění bez "undefined" v obou jazycích', () => {
    for (const question of QUESTIONS) {
      for (const language of LANGUAGES) {
        const message = describeRevealedQuizAnswer(question, language)
        expect(message.text.trim().length).toBeGreaterThan(0)
        expect(message.spoken.trim().length).toBeGreaterThan(0)
        expect(message.text).not.toContain('undefined')
        expect(message.spoken).not.toContain('undefined')
      }
    }
  })

  it('u částí stromu zvolí správný tvar "Tohle je / Tohle jsou"', () => {
    expect(describeRevealedQuizAnswer(treePart('trunk'), 'cs').text).toContain('Tohle je kmen')
    expect(describeRevealedQuizAnswer(treePart('roots'), 'cs').text).toContain('Tohle jsou kořeny')
  })
})

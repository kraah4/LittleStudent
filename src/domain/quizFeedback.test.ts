import { describe, it, expect } from 'vitest'
import { describeQuizQuestion, describeRevealedQuizAnswer, formatComparisonSide } from './quizFeedback'
import type { QuizQuestion } from './quiz'
import type { AppLanguage } from './types'

const LANGUAGES: readonly AppLanguage[] = ['cs', 'en']
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u

const comparison: QuizQuestion = {
  kind: 'comparison',
  left: { value: 7, expression: { left: 3, operation: '+', right: 4 } },
  right: { value: 5 },
  optionIds: ['<', '=', '>'],
  correctOptionId: '>',
}
const objects: QuizQuestion = { ...comparison, left: { value: 3 }, right: { value: 4 }, objectEmoji: '🍎', correctOptionId: '<' }
const plantPart: QuizQuestion = { kind: 'plant-part', optionIds: ['root', 'stem', 'leaf', 'fruit'], correctOptionId: 'leaf' }
const eatenPart: QuizQuestion = { kind: 'eaten-part', foodId: 'carrot', optionIds: ['root', 'stem', 'leaf', 'fruit'], correctOptionId: 'root' }
const letterForms: QuizQuestion = {
  kind: 'letter-forms',
  shownForm: 'print-lower',
  askedForm: 'script-upper',
  optionIds: ['a', 'b', 'c', 'd'],
  correctOptionId: 'a',
}
const ALL_QUESTIONS = [comparison, objects, plantPart, eatenPart, letterForms]

describe('formatComparisonSide', () => {
  it('číslo vypíše jako číslo', () => {
    expect(formatComparisonSide({ value: 12 })).toBe('12')
  })

  it('příklad vypíše s plus a s typografickým minusem', () => {
    expect(formatComparisonSide({ value: 7, expression: { left: 3, operation: '+', right: 4 } })).toBe('3 + 4')
    expect(formatComparisonSide({ value: 3, expression: { left: 8, operation: '-', right: 5 } })).toBe('8 − 5')
  })
})

describe('describeQuizQuestion', () => {
  it('každá otázka má neprázdné zadání bez emoji v obou jazycích', () => {
    for (const question of ALL_QUESTIONS) {
      for (const language of LANGUAGES) {
        const text = describeQuizQuestion(question, language)
        expect(text.length).toBeGreaterThan(0)
        expect(text).not.toMatch(EMOJI_PATTERN)
      }
    }
  })

  it('porovnání přečte obě strany slovy včetně příkladu', () => {
    expect(describeQuizQuestion(comparison, 'cs')).toContain('tři plus čtyři')
    expect(describeQuizQuestion(comparison, 'cs')).toContain('pět')
    expect(describeQuizQuestion(comparison, 'en')).toContain('three plus four')
  })

  it('část rostliny a potravina jsou v zadání jmenovány', () => {
    expect(describeQuizQuestion(plantPart, 'cs')).toContain('list')
    expect(describeQuizQuestion(plantPart, 'en')).toContain('leaf')
    expect(describeQuizQuestion(eatenPart, 'cs')).toContain('mrkev')
    expect(describeQuizQuestion(eatenPart, 'en')).toContain('carrot')
  })

  it('písmena se ptají na hledaný tvar', () => {
    expect(describeQuizQuestion(letterForms, 'cs')).toContain('velké psací')
    expect(describeQuizQuestion(letterForms, 'en')).toContain('capital cursive')
  })
})

describe('describeRevealedQuizAnswer', () => {
  it('každá otázka má neprázdný text a mluvené znění bez emoji', () => {
    for (const question of ALL_QUESTIONS) {
      for (const language of LANGUAGES) {
        const message = describeRevealedQuizAnswer(question, language)
        expect(message.text.length).toBeGreaterThan(0)
        expect(message.spoken?.length ?? 0).toBeGreaterThan(0)
        expect(message.spoken).not.toMatch(EMOJI_PATTERN)
      }
    }
  })

  it('porovnání ukáže znaménko a vysvětlí výsledek příkladu', () => {
    const cs = describeRevealedQuizAnswer(comparison, 'cs')
    expect(cs.text).toContain('3 + 4 > 5')
    expect(cs.spoken).toContain('tři plus čtyři je sedm')
    expect(cs.spoken).toContain('je více než')
    const en = describeRevealedQuizAnswer(comparison, 'en')
    expect(en.text).toContain('3 + 4 > 5')
    expect(en.spoken).toContain('three plus four is seven')
    expect(en.spoken).toContain('is more than')
  })

  it('porovnání bez příkladu nevysvětluje výsledek navíc', () => {
    const cs = describeRevealedQuizAnswer(objects, 'cs')
    expect(cs.spoken).toContain('je méně než')
    expect(cs.spoken).not.toContain('plus')
  })

  it('rovnost použije správnou frázi', () => {
    const equal: QuizQuestion = { ...objects, left: { value: 4 }, right: { value: 4 }, correctOptionId: '=' }
    expect(describeRevealedQuizAnswer(equal, 'cs').spoken).toContain('se rovná')
    expect(describeRevealedQuizAnswer(equal, 'en').spoken).toContain('is equal to')
  })

  it('část rostliny a potravina jmenují správnou část', () => {
    expect(describeRevealedQuizAnswer(plantPart, 'cs').text).toContain('list')
    expect(describeRevealedQuizAnswer(plantPart, 'en').text).toContain('leaf')
    const cs = describeRevealedQuizAnswer(eatenPart, 'cs')
    expect(cs.text).toContain('mrkev')
    expect(cs.text).toContain('kořen')
    const en = describeRevealedQuizAnswer(eatenPart, 'en')
    expect(en.text).toContain('carrot')
    expect(en.text).toContain('root')
  })
})

import { describe, it, expect } from 'vitest'
import { describeRevealedQuizAnswer } from './quizFeedback'
import { generateQuizQuestions } from './quiz'
import { MAX_WAGON_LENGTH, generateTrainQuestion, parseTrainOption } from './trains'

describe('vláčky z vagonků', () => {
  it('pro každou délku 3–9 je právě jedna správná možnost ze 4', () => {
    for (let length = 3; length <= 9; length++) {
      for (let run = 0; run < 20; run++) {
        const question = generateTrainQuestion(length)
        expect(question.options).toHaveLength(4)
        expect(new Set(question.options).size).toBe(4)
        const fitting = question.options.filter((option) => {
          const [first, second] = parseTrainOption(option)
          return first + second === length
        })
        expect(fitting).toEqual([question.correct])
      }
    }
  })

  it('vagonky mají délku 1 až 5', () => {
    const question = generateTrainQuestion(6)
    for (const option of question.options) {
      for (const wagon of parseTrainOption(option)) {
        expect(wagon).toBeGreaterThanOrEqual(1)
        expect(wagon).toBeLessThanOrEqual(MAX_WAGON_LENGTH)
      }
    }
  })

  it('kvíz z pravidel a vysvětlení po chybě', () => {
    const [question] = generateQuizQuestions({ kind: 'train', minLength: 3, maxLength: 9 }, 1)
    if (question?.kind !== 'train') throw new Error('Čekal jsem vláček.')
    expect(question.optionIds).toContain(question.correctOptionId)
    const [first, second] = parseTrainOption(question.correctOptionId)
    expect(describeRevealedQuizAnswer(question, 'cs').text).toBe(`${first} + ${second} = ${question.train.targetLength} 🍀`)
  })
})

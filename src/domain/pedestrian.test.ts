import { describe, it, expect } from 'vitest'
import { PEDESTRIAN_QUESTIONS, requirePedestrianQuestion } from './pedestrian'

describe('PEDESTRIAN_QUESTIONS', () => {
  it('každá otázka má unikátní id', () => {
    const ids = PEDESTRIAN_QUESTIONS.map((question) => question.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('správná odpověď je mezi možnostmi té samé otázky', () => {
    for (const question of PEDESTRIAN_QUESTIONS) {
      expect(question.optionIds).toContain(question.correctOptionId)
    }
  })

  it('možnosti jsou aspoň dvě a bez duplicit', () => {
    for (const question of PEDESTRIAN_QUESTIONS) {
      expect(question.optionIds.length).toBeGreaterThanOrEqual(2)
      expect(new Set(question.optionIds).size).toBe(question.optionIds.length)
    }
  })

  it('zadání i vysvětlení jsou vyplněná v obou jazycích', () => {
    for (const question of PEDESTRIAN_QUESTIONS) {
      for (const text of [question.prompt, question.reason]) {
        expect(text.cs.trim().length).toBeGreaterThan(0)
        expect(text.en.trim().length).toBeGreaterThan(0)
      }
    }
  })
})

describe('requirePedestrianQuestion', () => {
  it('najde existující otázku', () => {
    expect(requirePedestrianQuestion('light-go').id).toBe('light-go')
  })

  it('u neznámého id vyhodí chybu', () => {
    expect(() => requirePedestrianQuestion('neexistuje')).toThrow()
  })
})

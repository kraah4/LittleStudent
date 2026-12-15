import { describe, it, expect } from 'vitest'
import { SUBJECTS } from './topics'
import { generateQuizQuestions } from './quiz'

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

const TOPICS = SUBJECTS.flatMap((subject) => subject.topics)

describe('SUBJECTS', () => {
  it('id témat jsou unikátní', () => {
    const ids = TOPICS.map((topic) => topic.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('každé kvízové téma vygeneruje questionCount otázek bez výjimky', () => {
    for (const topic of TOPICS) {
      if (topic.kind !== 'quiz') continue
      for (let seed = 1; seed <= 20; seed++) {
        const questions = generateQuizQuestions(topic.rules, topic.questionCount, createSeededRandom(seed))
        expect(questions, topic.id).toHaveLength(topic.questionCount)
        for (const question of questions) expect(question.optionIds, topic.id).toContain(question.correctOptionId)
      }
    }
  })
})

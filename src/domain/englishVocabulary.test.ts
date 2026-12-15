import { describe, it, expect } from 'vitest'
import { ENGLISH_TOPICS, findCurrentSchoolTopic } from './englishVocabulary'

/** Poledne, aby změna letního času ani časové pásmo neposunuly datum. */
function day(year: number, month: number, dayOfMonth: number): Date {
  return new Date(year, month - 1, dayOfMonth, 12)
}

describe('ENGLISH_TOPICS', () => {
  it('id témat jsou unikátní', () => {
    const ids = ENGLISH_TOPICS.map((topic) => topic.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it.each(ENGLISH_TOPICS.map((topic) => [topic.id, topic] as const))('%s má unikátní id slovíček', (_id, topic) => {
    const ids = topic.words.map((word) => word.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  // Poslouchej a ukaž potřebuje 4 obrázky na výběr, pexeso aspoň 2 různá slova.
  it.each(ENGLISH_TOPICS.map((topic) => [topic.id, topic] as const))('%s má aspoň 4 slovíčka', (_id, topic) => {
    expect(topic.words.length).toBeGreaterThanOrEqual(4)
    expect(topic.words.length).toBeGreaterThanOrEqual(2)
  })

  it('každé téma má české i anglické jméno', () => {
    for (const topic of ENGLISH_TOPICS) {
      expect(topic.title.cs).not.toBe('')
      expect(topic.title.en).not.toBe('')
    }
  })
})

describe('findCurrentSchoolTopic', () => {
  it('uprostřed týdne vrátí téma s isThisWeek', () => {
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 12, 9))).toEqual({ topicId: 'en-winter', isThisWeek: true })
  })

  it('o víkendu po týdnu je téma ještě aktuální', () => {
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 12, 13))).toEqual({ topicId: 'en-winter', isThisWeek: true })
  })

  it('v pondělí po víkendu je téma jen naposledy probírané', () => {
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 12, 14))).toEqual({ topicId: 'en-winter', isThisWeek: false })
  })

  it('téma s více týdny se pozná v obou týdnech', () => {
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 11, 25))).toEqual({ topicId: 'en-opposites', isThisWeek: true })
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 12, 2))).toEqual({ topicId: 'en-opposites', isThisWeek: true })
  })

  it('před prvním školním týdnem nevrátí nic', () => {
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 1, 1))).toBeUndefined()
  })

  it('mezi týdny vrátí téma s nejpozdějším začátkem týdne', () => {
    // 28. 10. je po týdnu Halloweenu (19.–23. 10., víkend do 25. 10.) a před dalším týdnem (od 2. 11.).
    expect(findCurrentSchoolTopic(ENGLISH_TOPICS, day(2026, 10, 28))).toEqual({ topicId: 'en-halloween', isThisWeek: false })
  })
})

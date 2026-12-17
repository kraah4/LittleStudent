import { describe, it, expect } from 'vitest'
import {
  describeFinalRating,
  describeRevealedAnswer,
  describeRevealedWord,
  describeStreak,
  describeWrongAnswer,
  describeWrongChoice,
  pickPraiseMessage,
} from './feedback'
import { describeNumber, describeProblem, describeProblemQuestion } from './numberWords'
import { describeNumberInCzech, describeProblemQuestionInCzech } from './czechNumbers'

describe('describeWrongAnswer', () => {
  it.each([
    [5, 4],
    [3, 4],
  ])('o 1 vedle (%i vs %i) začíná "Skoro"', (given, correct) => {
    const message = describeWrongAnswer(given, correct)
    expect(message.text.startsWith('Skoro')).toBe(true)
    expect(message.spoken.startsWith('Skoro')).toBe(true)
  })

  it.each([
    [6, 4],
    [0, 4],
  ])('o víc než 1 vedle (%i vs %i) říká "To nevyšlo"', (given, correct) => {
    expect(describeWrongAnswer(given, correct).text.startsWith('To nevyšlo')).toBe(true)
  })
})

describe('describeWrongAnswer na poslední pokus', () => {
  it('běžný pokus vybízí k dalšímu zkusení, ne k poslednímu pokusu', () => {
    const message = describeWrongAnswer(5, 4)
    expect(message.text).toContain('Zkus to ještě jednou')
    expect(message.text).not.toContain('poslední pokus')
  })

  it.each([
    [5, 4, 'Skoro!'],
    [9, 4, 'To nevyšlo.'],
  ])('poslední pokus (%i vs %i) začíná "%s" a upozorní na poslední pokus', (given, correct, prefix) => {
    const message = describeWrongAnswer(given, correct, true)
    expect(message.text.startsWith(prefix)).toBe(true)
    expect(message.spoken.startsWith(prefix)).toBe(true)
    expect(message.text).toContain('poslední pokus')
    expect(message.spoken).toContain('poslední pokus')
    expect(message.text).not.toContain('Zkus to ještě jednou')
  })
})

describe('describeStreak', () => {
  it('vrací zprávu jen pro násobky 5', () => {
    expect(describeStreak(5)?.text).toContain('5')
    expect(describeStreak(10)).toBeDefined()
    expect(describeStreak(20)).toBeDefined()
  })

  it.each([0, 1, 4, 6, 9, 11])('pro %i nevrací nic', (streak) => {
    expect(describeStreak(streak)).toBeUndefined()
  })

  it('mluvený text má číslo slovy', () => {
    expect(describeStreak(5)?.spoken).toBe('Paráda! pětkrát za sebou správně!')
  })
})

describe('česká čísla a otázky', () => {
  it('sestaví otázku na sčítání s ženským tvarem jedna', () => {
    expect(describeProblemQuestionInCzech({ left: 3, operation: '+', right: 1, answer: 4 })).toBe('Kolik je tři plus jedna?')
  })

  it('sestaví otázku na odčítání se slovem mínus', () => {
    expect(describeProblemQuestionInCzech({ left: 5, operation: '-', right: 2, answer: 3 })).toBe('Kolik je pět mínus dvě?')
  })

  it('čísla mimo slovník vypíše číslicemi', () => {
    expect(describeNumberInCzech(21)).toBe('21')
    expect(describeNumberInCzech(10)).toBe('deset')
  })
})

describe('ostatní zprávy', () => {
  it('describeRevealedAnswer ukáže správný výsledek číslicí i slovy', () => {
    const message = describeRevealedAnswer({ left: 3, operation: '+', right: 1, answer: 4 })
    expect(message.text).toContain('Správně je 4')
    expect(message.spoken).toContain('tři plus jedna je čtyři')
  })

  it('describeFinalRating vrací zprávu pro každý počet hvězd', () => {
    for (const stars of [0, 1, 2, 3] as const) {
      expect(describeFinalRating(stars).text.length).toBeGreaterThan(0)
    }
    expect(describeFinalRating(3).text).not.toBe(describeFinalRating(0).text)
  })

  it('pickPraiseMessage zvládne i krajní hodnoty náhodné funkce', () => {
    expect(pickPraiseMessage(() => 0).text.length).toBeGreaterThan(0)
    expect(pickPraiseMessage(() => 0.999999).text.length).toBeGreaterThan(0)
  })
})

describe('anglické varianty zpětné vazby', () => {
  it('pochvala v angličtině je z anglické sady a bez české diakritiky', () => {
    for (const fraction of [0, 0.3, 0.6, 0.99]) {
      const message = pickPraiseMessage(() => fraction, 'en')
      expect(message.spoken).not.toMatch(/[áčďéěíňóřšťúůýž]/i)
      expect(message.text).not.toBe(pickPraiseMessage(() => fraction, 'cs').text)
    }
  })

  it('describeWrongAnswer: o 1 vedle je "So close!", jinak "Not quite."', () => {
    expect(describeWrongAnswer(5, 4, false, 'en').spoken).toBe('So close! Try again.')
    expect(describeWrongAnswer(9, 4, false, 'en').spoken).toBe('Not quite. Try again.')
    expect(describeWrongAnswer(9, 4, true, 'en').spoken).toBe('Not quite. One last try.')
  })

  it('describeRevealedAnswer říká správný výsledek anglicky', () => {
    const message = describeRevealedAnswer({ left: 3, operation: '+', right: 1, answer: 4 }, 'en')
    expect(message.text).toContain('The answer is 4')
    expect(message.spoken.startsWith('three plus one is four')).toBe(true)
  })

  it('describeStreak a describeFinalRating mají anglickou variantu', () => {
    expect(describeStreak(5, 'en')?.spoken).toBe('Brilliant! five in a row!')
    expect(describeFinalRating(3, 'en').text).toContain('star')
  })
})

describe('describeWrongChoice', () => {
  it('česky: ne poslední a poslední pokus', () => {
    expect(describeWrongChoice(false, 'cs').spoken).toBe('Tohle ne. Zkus to znovu.')
    expect(describeWrongChoice(true, 'cs').spoken).toBe('Tohle ne. Ještě poslední pokus.')
  })

  it('anglicky: ne poslední a poslední pokus', () => {
    expect(describeWrongChoice(false, 'en').spoken).toBe('Not that one. Try again.')
    expect(describeWrongChoice(true, 'en').spoken).toBe('Not that one. One last try.')
  })
})

describe('describeRevealedWord', () => {
  it('česky i anglicky uvede anglické slovo na obrazovce', () => {
    expect(describeRevealedWord('hat', 'cs').text).toContain('hat')
    expect(describeRevealedWord('hat', 'en').text).toContain('hat')
  })

  it('předčítaný text neobsahuje anglické slovo, aby se neříkalo v nesprávném jazyce', () => {
    expect(describeRevealedWord('hat', 'cs').spoken).toBe('Nevadí, příště to dáš!')
    expect(describeRevealedWord('hat', 'en').spoken).toBe('Never mind, you will get it next time!')
  })
})

describe('numberWords', () => {
  const problem = { left: 3, operation: '+', right: 1, answer: 4 } as const

  it('describeNumber v obou jazycích, mimo tabulku vrátí číslici', () => {
    expect(describeNumber(7, 'en')).toBe('seven')
    expect(describeNumber(20, 'en')).toBe('twenty')
    expect(describeNumber(2, 'cs')).toBe('dvě')
    expect(describeNumber(21, 'en')).toBe('21')
  })

  it('describeProblemQuestion anglicky', () => {
    expect(describeProblemQuestion(problem, 'en')).toBe('What is three plus one?')
    expect(describeProblemQuestion({ left: 5, operation: '-', right: 2, answer: 3 }, 'en')).toBe('What is five minus two?')
  })

  it('describeProblem a describeProblemQuestion česky', () => {
    expect(describeProblem({ left: 5, operation: '-', right: 2, answer: 3 }, 'cs')).toBe('pět mínus dvě')
    expect(describeProblemQuestion(problem, 'cs')).toBe('Kolik je tři plus jedna?')
  })
})

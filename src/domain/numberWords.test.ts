import { describe, it, expect } from 'vitest'
import { describeProblemQuestion } from './numberWords'
import type { ArithmeticProblem } from './types'

const houseKnownLeft: ArithmeticProblem = {
  left: 7,
  operation: '-',
  right: 3,
  answer: 4,
  presentation: { kind: 'house', knownSide: 'left' },
}
const houseKnownRight: ArithmeticProblem = { ...houseKnownLeft, presentation: { kind: 'house', knownSide: 'right' } }

describe('describeProblemQuestion – domeček', () => {
  it('česky: známé číslo vlevo', () => {
    expect(describeProblemQuestion(houseKnownLeft, 'cs')).toBe('sedm je tři a kolik?')
  })

  it('česky: známé číslo vpravo', () => {
    expect(describeProblemQuestion(houseKnownRight, 'cs')).toBe('sedm je kolik a tři?')
  })

  it('anglicky: známé číslo vlevo', () => {
    expect(describeProblemQuestion(houseKnownLeft, 'en')).toBe('three and what make seven?')
  })

  it('anglicky: známé číslo vpravo', () => {
    expect(describeProblemQuestion(houseKnownRight, 'en')).toBe('What and three make seven?')
  })
})

describe('describeProblemQuestion – rovnice', () => {
  it('anglicky se ptá na výsledek příkladu', () => {
    expect(describeProblemQuestion({ left: 2, operation: '+', right: 3, answer: 5 }, 'en')).toBe('What is two plus three?')
  })
})

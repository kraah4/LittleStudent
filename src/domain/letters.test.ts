import { describe, it, expect } from 'vitest'
import { CZECH_LETTERS, findConfusableLetters, isScriptForm, isUpperCaseForm, letterInForm } from './letters'
import type { LetterForm } from './types'

describe('findConfusableLetters', () => {
  it('b se plete s d a p', () => {
    expect(findConfusableLetters('b').sort()).toEqual(['d', 'p'])
  })

  it('nevrací samo písmeno a sloučí skupiny bez duplicit', () => {
    const confusable = findConfusableLetters('u')
    expect(confusable).not.toContain('u')
    expect(new Set(confusable).size).toBe(confusable.length)
    expect(confusable).toEqual(expect.arrayContaining(['n', 'v']))
  })

  it('vrací jen písmena z CZECH_LETTERS', () => {
    for (const letter of CZECH_LETTERS) {
      for (const candidate of findConfusableLetters(letter)) expect(CZECH_LETTERS).toContain(candidate)
    }
  })

  it('neznámé písmeno nemá žádné zaměnitelné', () => {
    expect(findConfusableLetters('q')).toEqual([])
  })
})

describe('letterInForm', () => {
  it('velké tvary dávají velké české písmeno', () => {
    expect(letterInForm('č', 'print-upper')).toBe('Č')
    expect(letterInForm('ř', 'script-upper')).toBe('Ř')
    expect(letterInForm('a', 'print-upper')).toBe('A')
  })

  it('malé tvary ponechají písmeno', () => {
    expect(letterInForm('š', 'print-lower')).toBe('š')
    expect(letterInForm('š', 'script-lower')).toBe('š')
  })
})

describe('isScriptForm a isUpperCaseForm', () => {
  const cases: [LetterForm, boolean, boolean][] = [
    ['print-upper', false, true],
    ['print-lower', false, false],
    ['script-upper', true, true],
    ['script-lower', true, false],
  ]
  it.each(cases)('%s: psací=%s, velké=%s', (form, script, upper) => {
    expect(isScriptForm(form)).toBe(script)
    expect(isUpperCaseForm(form)).toBe(upper)
  })
})

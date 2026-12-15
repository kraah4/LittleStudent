import type { LetterForm, LocalizedText } from './types'

/**
 * Písmena pro první třídu. Chybí q, w, x (učí se později), samostatná písmena s čárkou
 * a kroužkem (liší se jen znaménkem) a „ch“ (dvě písmena, ne jeden tvar).
 */
export const CZECH_LETTERS: readonly string[] = [
  'a', 'b', 'c', 'č', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm',
  'n', 'o', 'p', 'r', 'ř', 's', 'š', 't', 'u', 'v', 'y', 'z', 'ž',
]

/**
 * Písmena, která si děti v první třídě pletou (tvarem tiskacím i psacím). Mezi možnostmi
 * je vždy aspoň jedno z nich – jinak by šlo správné písmeno najít podle hrubého tvaru.
 */
const CONFUSABLE_GROUPS: readonly (readonly string[])[] = [
  ['b', 'd', 'p'],
  ['m', 'n'],
  ['n', 'u'],
  ['u', 'v'],
  ['c', 'č', 'e'],
  ['s', 'š'],
  ['z', 'ž'],
  ['r', 'ř'],
  ['h', 'k'],
  ['l', 't', 'f'],
  ['i', 'j'],
  ['v', 'y'],
  ['a', 'o'],
  ['g', 'y'],
]

export function findConfusableLetters(letter: string): string[] {
  const confusable = CONFUSABLE_GROUPS.filter((group) => group.includes(letter)).flat()
  return [...new Set(confusable)].filter((candidate) => candidate !== letter && CZECH_LETTERS.includes(candidate))
}

export const LETTER_FORM_NAMES: Readonly<Record<LetterForm, LocalizedText>> = {
  'print-upper': { cs: 'velké tiskací', en: 'capital print' },
  'print-lower': { cs: 'malé tiskací', en: 'small print' },
  'script-upper': { cs: 'velké psací', en: 'capital cursive' },
  'script-lower': { cs: 'malé psací', en: 'small cursive' },
}

export function isUpperCaseForm(form: LetterForm): boolean {
  return form === 'print-upper' || form === 'script-upper'
}

export function isScriptForm(form: LetterForm): boolean {
  return form === 'script-upper' || form === 'script-lower'
}

/** Text písmene v daném tvaru (psací podobu dodá font, tady jde jen o velikost). */
export function letterInForm(letter: string, form: LetterForm): string {
  return isUpperCaseForm(form) ? letter.toLocaleUpperCase('cs') : letter
}

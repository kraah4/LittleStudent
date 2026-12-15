import type { AppLanguage, ArithmeticProblem } from './types'
import { describeNumberInCzech, describeProblemInCzech } from './czechNumbers'

const ENGLISH_NUMBER_WORDS: readonly string[] = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
]

export function describeNumber(value: number, language: AppLanguage): string {
  if (language === 'cs') return describeNumberInCzech(value)
  return ENGLISH_NUMBER_WORDS[value] ?? String(value)
}

export function describeProblem(problem: ArithmeticProblem, language: AppLanguage): string {
  if (language === 'cs') return describeProblemInCzech(problem)
  // Britská škola říká „take away“, ale „minus“ je pro děti srozumitelnější a jednoznačné.
  const operationWord = problem.operation === '+' ? 'plus' : 'minus'
  return `${describeNumber(problem.left, 'en')} ${operationWord} ${describeNumber(problem.right, 'en')}`
}

export function describeProblemQuestion(problem: ArithmeticProblem, language: AppLanguage): string {
  if (problem.presentation?.kind === 'house') {
    // Domeček: left = celek, right = známá část (viz NumberHousePresentation).
    const total = describeNumber(problem.left, language)
    const known = describeNumber(problem.right, language)
    const knownFirst = problem.presentation.knownSide === 'left'
    if (language === 'cs') return knownFirst ? `${total} je ${known} a kolik?` : `${total} je kolik a ${known}?`
    return knownFirst ? `${known} and what make ${total}?` : `What and ${known} make ${total}?`
  }
  return language === 'cs' ? `Kolik je ${describeProblem(problem, 'cs')}?` : `What is ${describeProblem(problem, 'en')}?`
}

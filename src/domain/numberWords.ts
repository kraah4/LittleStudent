import type { AppLanguage, ArithmeticProblem } from './types'
import { describeNumberInCzech, describeProblemInCzech } from './czechNumbers'
import { countingObjectName, requireCountingObject } from './pictureCounting'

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
  const picture = problem.presentation
  if (picture && picture.kind !== 'house') {
    switch (picture.kind) {
      case 'count': {
        const name = countingObjectName(requireCountingObject(picture.objectId), 5, language)
        return language === 'cs' ? `Kolik je tu ${name}?` : `How many ${name} are there?`
      }
      case 'groups':
        return language === 'cs' ? 'Kolik je to dohromady?' : 'How many altogether?'
      case 'hidden': {
        const name = countingObjectName(requireCountingObject(picture.objectId), problem.left, language)
        const total = describeNumber(problem.left, language)
        if (language === 'en') return `There are ${total} ${name} altogether. How many are under the cup?`
        // „Celkem jsou tu tři jahody“, ale „Celkem je tu šest jahod“.
        const verb = problem.left <= 4 ? 'jsou' : 'je'
        return `Celkem ${verb} tu ${total} ${name}. Kolik jich je pod hrnkem?`
      }
      case 'tally':
        return language === 'cs' ? 'Kolik je tu čárek?' : 'How many lines are there?'
    }
  }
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

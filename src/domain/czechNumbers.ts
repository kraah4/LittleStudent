import type { ArithmeticProblem } from './types'

// Při počítání se v češtině používá ženský tvar „jedna, dvě“ („jedna plus dvě je tři“).
const CZECH_NUMBER_WORDS: readonly string[] = [
  'nula', 'jedna', 'dvě', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset',
  'jedenáct', 'dvanáct', 'třináct', 'čtrnáct', 'patnáct', 'šestnáct', 'sedmnáct', 'osmnáct', 'devatenáct', 'dvacet',
]

export function describeNumberInCzech(value: number): string {
  return CZECH_NUMBER_WORDS[value] ?? String(value)
}

export function describeProblemInCzech(problem: ArithmeticProblem): string {
  const operationWord = problem.operation === '+' ? 'plus' : 'mínus'
  return `${describeNumberInCzech(problem.left)} ${operationWord} ${describeNumberInCzech(problem.right)}`
}

export function describeProblemQuestionInCzech(problem: ArithmeticProblem): string {
  return `Kolik je ${describeProblemInCzech(problem)}?`
}

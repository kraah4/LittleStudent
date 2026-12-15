import type {
  ArithmeticGeneratorRules,
  ArithmeticOperation,
  ArithmeticProblem,
  DecompositionGeneratorRules,
} from './types'

export type RandomSource = () => number

/** Přechod přes desítku = při počítání „po jednotkách“ se musí přejít do další (nebo předchozí) desítky. */
export function crossesTen(left: number, operation: ArithmeticOperation, right: number): boolean {
  if (operation === '+') return (left % 10) + (right % 10) > 10
  return left % 10 < right % 10
}

function isAllowedByRules(problem: ArithmeticProblem, rules: ArithmeticGeneratorRules): boolean {
  const { left, operation, right, answer } = problem
  if (answer < rules.minNumber || answer > rules.maxNumber) return false
  if (rules.requireSecondDecade && Math.max(left, right, answer) <= 10) return false
  if (rules.tenCrossing === 'forbidden' && crossesTen(left, operation, right)) return false
  if (rules.tenCrossing === 'required' && !crossesTen(left, operation, right)) return false
  return true
}

/** Všechny příklady, které pravidla připouštějí (operandy i výsledek v rozsahu). */
export function listAllowedProblems(rules: ArithmeticGeneratorRules): ArithmeticProblem[] {
  const problems: ArithmeticProblem[] = []
  const { minNumber, maxNumber } = rules
  for (let left = minNumber; left <= maxNumber; left++) {
    for (let right = minNumber; right <= maxNumber; right++) {
      const candidates: ArithmeticProblem[] = []
      if (rules.operations.includes('+')) candidates.push({ left, operation: '+', right, answer: left + right })
      if (rules.operations.includes('-')) candidates.push({ left, operation: '-', right, answer: left - right })
      problems.push(...candidates.filter((candidate) => isAllowedByRules(candidate, rules)))
    }
  }
  return problems
}

export function isSameProblem(first: ArithmeticProblem, second: ArithmeticProblem): boolean {
  return first.left === second.left && first.operation === second.operation && first.right === second.right
}

export function shuffle<T>(items: readonly T[], random: RandomSource = Math.random): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1))
    const current = result[index] as T
    result[index] = result[swapIndex] as T
    result[swapIndex] = current
  }
  return result
}

/**
 * Vybere `count` položek z promíchaného „balíčku“ všech možností, takže se v sadě objeví
 * co nejvíc různých položek a žádná se neopakuje hned po sobě (stejný příklad dvakrát
 * za sebou dítě vnímá jako chybu aplikace).
 */
export function drawFromDeck<T>(
  allItems: readonly T[],
  count: number,
  isSame: (first: T, second: T) => boolean,
  random: RandomSource = Math.random,
): T[] {
  if (allItems.length === 0) throw new Error('Není z čeho vybírat.')
  const drawn: T[] = []
  let deck: T[] = []
  while (drawn.length < count) {
    if (deck.length === 0) deck = shuffle(allItems, random)
    const previous = drawn[drawn.length - 1]
    const isRepeat = (item: T) => previous !== undefined && isSame(item, previous)
    // Zbývají-li v balíčku jen „stejné“ položky, přimícháme další balíček – jinak by
    // se opakování na konci balíčku vynutilo.
    if (deck.every(isRepeat) && !allItems.every(isRepeat)) deck = [...shuffle(allItems, random), ...deck]
    let pickIndex = deck.length - 1
    while (pickIndex > 0 && isRepeat(deck[pickIndex] as T)) pickIndex--
    const [picked] = deck.splice(pickIndex, 1)
    drawn.push(picked as T)
  }
  return drawn
}

export function generateProblemSet(
  rules: ArithmeticGeneratorRules,
  problemCount: number,
  random: RandomSource = Math.random,
): ArithmeticProblem[] {
  const allowedProblems = listAllowedProblems(rules)
  if (allowedProblems.length === 0) throw new Error('Pravidla tématu nepřipouštějí žádný příklad.')
  return drawFromDeck(allowedProblems, problemCount, isSameProblem, random)
}

/**
 * Všechny rozklady v domečku. Nula se vynechává: „5 = 5 + 0“ dítě nic nenaučí.
 * U desítek a jednotek je jedna část vždy 10, druhá jsou jednotky (14 = 10 + 4).
 */
export function listDecompositionProblems(rules: DecompositionGeneratorRules): ArithmeticProblem[] {
  const problems: ArithmeticProblem[] = []
  for (let total = rules.minTotal; total <= rules.maxTotal; total++) {
    if (rules.tensAndUnits) {
      const units = total - 10
      if (units < 1 || units > 9) continue
      // Známá je buď desítka (10 + ?), nebo jednotky (? + 4); desítka stojí vždy vlevo jako v zápisu čísla.
      problems.push({ left: total, operation: '-', right: 10, answer: units, presentation: { kind: 'house', knownSide: 'left' } })
      problems.push({ left: total, operation: '-', right: units, answer: 10, presentation: { kind: 'house', knownSide: 'right' } })
      continue
    }
    for (let known = 1; known < total; known++) {
      for (const knownSide of ['left', 'right'] as const) {
        problems.push({ left: total, operation: '-', right: known, answer: total - known, presentation: { kind: 'house', knownSide } })
      }
    }
  }
  return problems
}

/** Příklady pro téma s klávesnicí – sčítání a odčítání, nebo rozklad v domečku. */
export function generateExerciseProblems(
  rules: ArithmeticGeneratorRules | DecompositionGeneratorRules,
  problemCount: number,
  random: RandomSource = Math.random,
): ArithmeticProblem[] {
  if (rules.kind === 'arithmetic') return generateProblemSet(rules, problemCount, random)
  const problems = listDecompositionProblems(rules)
  if (problems.length === 0) throw new Error('Pravidla tématu nepřipouštějí žádný rozklad.')
  // Stejný celek dvakrát za sebou by vypadal jako opakovaný příklad, i když se liší strana.
  return drawFromDeck(problems, problemCount, (first, second) => first.left === second.left, random)
}

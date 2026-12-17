import { drawFromDeck, shuffle, type RandomSource } from './problemGenerator'
import type { TrainQuizRules } from './types'

/** Nejdelší vagonek. Delší by se na šířku telefonu nevešel vedle druhého. */
export const MAX_WAGON_LENGTH = 5

export interface TrainQuestionData {
  /** Délka kolejí – kolik políček mají dva vagonky dohromady zabrat. */
  readonly targetLength: number
  /** Možnosti jako id „2+3“; správná je ta, jejíž vagonky dají dohromady targetLength. */
  readonly options: readonly string[]
  readonly correct: string
}

export function trainOptionId(first: number, second: number): string {
  return `${first}+${second}`
}

export function parseTrainOption(optionId: string): readonly [number, number] {
  const [first, second] = optionId.split('+').map(Number)
  if (first === undefined || second === undefined || Number.isNaN(first) || Number.isNaN(second)) {
    throw new Error(`Neplatný vláček: ${optionId}`)
  }
  return [first, second]
}

/** Všechny dvojice vagonků s daným součtem (pořadí rozlišujeme: 2 + 3 a 3 + 2 jsou dva vláčky). */
function pairsWithSum(sum: number): [number, number][] {
  const pairs: [number, number][] = []
  for (let first = 1; first <= MAX_WAGON_LENGTH; first++) {
    const second = sum - first
    if (second >= 1 && second <= MAX_WAGON_LENGTH) pairs.push([first, second])
  }
  return pairs
}

const OPTION_COUNT = 4

/**
 * Jedna správná dvojice a tři špatné, které jsou o jedno políčko kratší nebo delší. Tak se
 * odpověď nedá uhodnout podle toho, který vláček „vypadá“ nejdelší – dítě musí počítat.
 */
export function generateTrainQuestion(targetLength: number, random: RandomSource = Math.random): TrainQuestionData {
  const correctPairs = pairsWithSum(targetLength)
  const correctPair = correctPairs[Math.floor(random() * correctPairs.length)]
  if (!correctPair) throw new Error(`Z vagonků nejde postavit vláček dlouhý ${targetLength}.`)
  const wrongPairs = shuffle([...pairsWithSum(targetLength - 1), ...pairsWithSum(targetLength + 1)], random)
  const options = [trainOptionId(...correctPair), ...wrongPairs.slice(0, OPTION_COUNT - 1).map((pair) => trainOptionId(...pair))]
  return { targetLength, options: shuffle(options, random), correct: trainOptionId(...correctPair) }
}

export function generateTrainQuestions(rules: TrainQuizRules, questionCount: number, random: RandomSource = Math.random): TrainQuestionData[] {
  const minLength = Math.max(2, rules.minLength)
  const maxLength = Math.min(2 * MAX_WAGON_LENGTH - 1, rules.maxLength)
  const lengths = Array.from({ length: maxLength - minLength + 1 }, (_, index) => minLength + index)
  if (lengths.length === 0) throw new Error('Pravidla vláčků nepřipouštějí žádnou délku.')
  return drawFromDeck(lengths, questionCount, (first, second) => first === second, random).map((length) => generateTrainQuestion(length, random))
}

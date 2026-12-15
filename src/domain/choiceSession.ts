import { shuffle, type RandomSource } from './problemGenerator'
import { calculateStarRating } from './scoring'
import type { StarRating } from './types'

/**
 * Hra „Poslouchej a ukaž“: dítě slyší slovo a klepne na jeden ze 4 obrázků.
 * Proti tipování: hvězdičky jen za odpovědi napoprvé, 4 možnosti a každé slovo
 * přijde v sadě dvakrát pokaždé s jinými obrázky – náhodou se dobré hodnocení nezíská.
 */
export interface ChoiceRound {
  readonly targetId: string
  readonly optionIds: readonly string[]
}

export interface ChoiceRoundRules {
  readonly optionCount: number
  readonly repetitions: number
  readonly maxRounds: number
}

export const DEFAULT_CHOICE_RULES: ChoiceRoundRules = { optionCount: 4, repetitions: 2, maxRounds: 20 }

/**
 * Dva pokusy na kolo: se 4 obrázky by třetí pokus znamenal výběr ze dvou zbývajících,
 * tedy skoro jistý zásah bez porozumění. U matematiky jsou pokusy tři, tam se tipovat nedá.
 */
export const MAX_CHOICE_ATTEMPTS = 2

function sameOptionSet(first: readonly string[], second: readonly string[]): boolean {
  return first.length === second.length && first.every((optionId) => second.includes(optionId))
}

function pickOptions(
  targetId: string,
  wordIds: readonly string[],
  optionCount: number,
  random: RandomSource,
): string[] {
  const distractors = shuffle(
    wordIds.filter((wordId) => wordId !== targetId),
    random,
  ).slice(0, Math.max(0, optionCount - 1))
  return shuffle([targetId, ...distractors], random)
}

/**
 * @param wordIds všechna slova tématu – z nich se berou obrázky na výběr
 * @param targetWordIds slova, na která se ptáme (procvičování chyb = jen chybná slova,
 *   ale obrázky na výběr jsou dál z celého tématu, jinak by šlo hádat vyřazováním)
 */
export function generateChoiceRounds(
  wordIds: readonly string[],
  rules: ChoiceRoundRules = DEFAULT_CHOICE_RULES,
  random: RandomSource = Math.random,
  targetWordIds: readonly string[] = wordIds,
): ChoiceRound[] {
  const uniqueWordIds = [...new Set(wordIds)]
  const uniqueTargetIds = [...new Set(targetWordIds)].filter((wordId) => uniqueWordIds.includes(wordId))
  if (uniqueTargetIds.length === 0) throw new Error('Téma nemá žádná slovíčka.')
  const targetCount = Math.min(rules.maxRounds, uniqueTargetIds.length * rules.repetitions)

  // Pořadí cílů: promíchané „balíčky“ všech slov, bez stejného slova dvakrát za sebou.
  const targets: string[] = []
  let deck: string[] = []
  while (targets.length < targetCount) {
    if (deck.length === 0) deck = shuffle(uniqueTargetIds, random)
    const previous = targets[targets.length - 1]
    let pickIndex = deck.length - 1
    while (pickIndex > 0 && deck[pickIndex] === previous && uniqueTargetIds.length > 1) pickIndex--
    const [picked] = deck.splice(pickIndex, 1)
    targets.push(picked as string)
  }

  const lastOptionsByTarget = new Map<string, string[]>()
  return targets.map((targetId) => {
    let options = pickOptions(targetId, uniqueWordIds, rules.optionCount, random)
    const previousOptions = lastOptionsByTarget.get(targetId)
    // Při opakování slova zkusíme jinou sestavu obrázků, aby si dítě nepamatovalo jen pozici.
    for (let attempt = 0; previousOptions && sameOptionSet(options, previousOptions) && attempt < 5; attempt++) {
      options = pickOptions(targetId, uniqueWordIds, rules.optionCount, random)
    }
    lastOptionsByTarget.set(targetId, options)
    return { targetId, optionIds: options }
  })
}

export type ChoicePhase = 'answering' | 'retrying' | 'correct' | 'revealed' | 'finished'

export interface ChoiceOutcome {
  readonly targetId: string
  readonly solvedOnFirstTry: boolean
  readonly solved: boolean
}

export interface ChoiceState {
  readonly rounds: readonly ChoiceRound[]
  /** Kolik pokusů má dítě na jedno kolo, než se ukáže správná odpověď. */
  readonly maxAttempts: number
  readonly currentIndex: number
  readonly phase: ChoicePhase
  readonly wrongOptionIds: readonly string[]
  readonly outcomes: readonly ChoiceOutcome[]
  readonly firstTryStreak: number
  readonly bestFirstTryStreak: number
}

export type ChoiceAction =
  | { readonly type: 'chooseOption'; readonly optionId: string }
  | { readonly type: 'continueToNextRound' }

export function createChoiceState(rounds: readonly ChoiceRound[], maxAttempts: number = MAX_CHOICE_ATTEMPTS): ChoiceState {
  if (rounds.length === 0) throw new Error('Hra musí mít aspoň jedno kolo.')
  if (maxAttempts < 1) throw new Error('Kolo musí mít aspoň jeden pokus.')
  return {
    rounds,
    maxAttempts,
    currentIndex: 0,
    phase: 'answering',
    wrongOptionIds: [],
    outcomes: [],
    firstTryStreak: 0,
    bestFirstTryStreak: 0,
  }
}

export function getCurrentRound(state: ChoiceState): ChoiceRound {
  return state.rounds[Math.min(state.currentIndex, state.rounds.length - 1)] as ChoiceRound
}

function chooseOption(state: ChoiceState, optionId: string): ChoiceState {
  if (state.phase !== 'answering' && state.phase !== 'retrying') return state
  const round = getCurrentRound(state)
  if (!round.optionIds.includes(optionId) || state.wrongOptionIds.includes(optionId)) return state

  if (optionId === round.targetId) {
    const solvedOnFirstTry = state.phase === 'answering'
    const firstTryStreak = solvedOnFirstTry ? state.firstTryStreak + 1 : 0
    return {
      ...state,
      phase: 'correct',
      outcomes: [...state.outcomes, { targetId: round.targetId, solvedOnFirstTry, solved: true }],
      firstTryStreak,
      bestFirstTryStreak: Math.max(state.bestFirstTryStreak, firstTryStreak),
    }
  }

  const wrongOptionIds = [...state.wrongOptionIds, optionId]
  if (wrongOptionIds.length < state.maxAttempts) return { ...state, phase: 'retrying', wrongOptionIds }
  return {
    ...state,
    phase: 'revealed',
    wrongOptionIds,
    outcomes: [...state.outcomes, { targetId: round.targetId, solvedOnFirstTry: false, solved: false }],
    firstTryStreak: 0,
  }
}

export function choiceReducer(state: ChoiceState, action: ChoiceAction): ChoiceState {
  switch (action.type) {
    case 'chooseOption':
      return chooseOption(state, action.optionId)
    case 'continueToNextRound': {
      if (state.phase !== 'correct' && state.phase !== 'revealed') return state
      const nextIndex = state.currentIndex + 1
      if (nextIndex >= state.rounds.length) return { ...state, phase: 'finished' }
      return { ...state, currentIndex: nextIndex, phase: 'answering', wrongOptionIds: [] }
    }
  }
}

export interface ChoiceSummary {
  readonly totalCount: number
  readonly firstTryCorrectCount: number
  readonly solvedCount: number
  readonly bestFirstTryStreak: number
  readonly stars: StarRating
  /** Slova, která dítě napoprvé nepoznalo (bez duplicit) – podklad pro „Procvičit chyby“. */
  readonly mistakenWordIds: readonly string[]
  /** Pořadí kol, která dítě napoprvé nevyřešilo – pro otázky, které nejsou slovíčka. */
  readonly mistakenRoundIndexes: readonly number[]
}

export function summarizeChoiceGame(state: ChoiceState): ChoiceSummary {
  const firstTryCorrectCount = state.outcomes.filter((outcome) => outcome.solvedOnFirstTry).length
  return {
    totalCount: state.rounds.length,
    firstTryCorrectCount,
    solvedCount: state.outcomes.filter((outcome) => outcome.solved).length,
    bestFirstTryStreak: state.bestFirstTryStreak,
    stars: calculateStarRating(firstTryCorrectCount, state.rounds.length),
    mistakenWordIds: [
      ...new Set(state.outcomes.filter((outcome) => !outcome.solvedOnFirstTry).map((outcome) => outcome.targetId)),
    ],
    // Výsledky přibývají po kolech v pořadí, takže index výsledku je index kola.
    mistakenRoundIndexes: state.outcomes.flatMap((outcome, roundIndex) => (outcome.solvedOnFirstTry ? [] : [roundIndex])),
  }
}

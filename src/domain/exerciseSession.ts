import type { ArithmeticProblem, StarRating } from './types'
import { calculateStarRating } from './scoring'

/**
 * Průběh jednoho cvičení jako čistý stavový automat (reducer). Žádné časovače ani
 * zvuky – ty řeší UI podle změn fáze. Díky tomu jde celá pravidla hry otestovat bez prohlížeče.
 *
 *   answering ──správně──▶ correct ──▶ další příklad / finished
 *       │ špatně
 *       ▼
 *   retrying ──správně──▶ correct
 *       │ špatně (dokud zbývají pokusy, zůstává v retrying)
 *       ▼ špatně i na poslední pokus
 *   revealed (ukáže správný výsledek) ──▶ další příklad / finished
 */
export type ExercisePhase = 'answering' | 'retrying' | 'correct' | 'revealed' | 'finished'

/** Kolik pokusů má dítě na jeden příklad, než mu ukážeme správný výsledek. */
export const MAX_ATTEMPTS_PER_PROBLEM = 3

export interface ProblemOutcome {
  readonly problem: ArithmeticProblem
  readonly givenAnswers: readonly number[]
  readonly solvedOnFirstTry: boolean
  /** Vyřešeno správně, i když třeba až na další pokus. */
  readonly solved: boolean
}

export interface ExerciseState {
  readonly problems: readonly ArithmeticProblem[]
  readonly currentIndex: number
  readonly phase: ExercisePhase
  readonly typedAnswer: string
  readonly givenAnswersForCurrent: readonly number[]
  readonly outcomes: readonly ProblemOutcome[]
  /** Počet příkladů v řadě vyřešených napoprvé. */
  readonly firstTryStreak: number
  /** Nejdelší řada v tomto cvičení – podklad pro odznáčky „X v řadě“. */
  readonly bestFirstTryStreak: number
  readonly maxAnswerDigits: number
}

export type ExerciseAction =
  | { readonly type: 'typeDigit'; readonly digit: number }
  | { readonly type: 'eraseDigit' }
  | { readonly type: 'submitAnswer' }
  | { readonly type: 'continueToNextProblem' }

export function createExerciseState(problems: readonly ArithmeticProblem[]): ExerciseState {
  if (problems.length === 0) throw new Error('Cvičení musí mít aspoň jeden příklad.')
  const largestAnswer = Math.max(...problems.map((problem) => problem.answer))
  return {
    problems,
    currentIndex: 0,
    phase: 'answering',
    typedAnswer: '',
    givenAnswersForCurrent: [],
    outcomes: [],
    firstTryStreak: 0,
    bestFirstTryStreak: 0,
    maxAnswerDigits: String(largestAnswer).length,
  }
}

export function getCurrentProblem(state: ExerciseState): ArithmeticProblem {
  return state.problems[Math.min(state.currentIndex, state.problems.length - 1)] as ArithmeticProblem
}

export function isWaitingForAnswer(state: ExerciseState): boolean {
  return state.phase === 'answering' || state.phase === 'retrying'
}

/**
 * Je napsaná odpověď hotová ke kontrole? Prvňáci zapomínali potvrzovat fajfkou, proto se kontroluje
 * sama, jakmile má odpověď tolik číslic jako výsledek. Správnou odpověď to nikdy neodmítne,
 * jen napoví, že výsledek je dvouciferný.
 */
export function isAnswerComplete(state: ExerciseState): boolean {
  if (!isWaitingForAnswer(state) || state.typedAnswer === '') return false
  return state.typedAnswer.length >= String(getCurrentProblem(state).answer).length
}

/** Kolik pokusů na aktuální příklad ještě zbývá (pro hlášku „Poslední pokus“). */
export function getRemainingAttempts(state: ExerciseState): number {
  return Math.max(0, MAX_ATTEMPTS_PER_PROBLEM - state.givenAnswersForCurrent.length)
}

function typeDigit(state: ExerciseState, digit: number): ExerciseState {
  if (!isWaitingForAnswer(state) || !Number.isInteger(digit) || digit < 0 || digit > 9) return state
  // U jednociferných výsledků nové klepnutí přepíše číslici – dítě nemusí mazat, když se přeťukne.
  if (state.maxAnswerDigits === 1) return { ...state, typedAnswer: String(digit) }
  if (state.typedAnswer.length >= state.maxAnswerDigits) return state
  const typedAnswer = state.typedAnswer === '0' ? String(digit) : state.typedAnswer + String(digit)
  return { ...state, typedAnswer }
}

function submitAnswer(state: ExerciseState): ExerciseState {
  if (!isWaitingForAnswer(state) || state.typedAnswer === '') return state
  const problem = getCurrentProblem(state)
  const givenAnswer = Number(state.typedAnswer)
  const givenAnswersForCurrent = [...state.givenAnswersForCurrent, givenAnswer]

  if (givenAnswer === problem.answer) {
    const solvedOnFirstTry = state.phase === 'answering'
    const firstTryStreak = solvedOnFirstTry ? state.firstTryStreak + 1 : 0
    return {
      ...state,
      phase: 'correct',
      givenAnswersForCurrent,
      outcomes: [...state.outcomes, { problem, givenAnswers: givenAnswersForCurrent, solvedOnFirstTry, solved: true }],
      firstTryStreak,
      bestFirstTryStreak: Math.max(state.bestFirstTryStreak, firstTryStreak),
    }
  }

  if (givenAnswersForCurrent.length < MAX_ATTEMPTS_PER_PROBLEM) {
    return { ...state, phase: 'retrying', typedAnswer: '', givenAnswersForCurrent }
  }

  return {
    ...state,
    phase: 'revealed',
    givenAnswersForCurrent,
    outcomes: [
      ...state.outcomes,
      { problem, givenAnswers: givenAnswersForCurrent, solvedOnFirstTry: false, solved: false },
    ],
    firstTryStreak: 0,
  }
}

function continueToNextProblem(state: ExerciseState): ExerciseState {
  if (state.phase !== 'correct' && state.phase !== 'revealed') return state
  const nextIndex = state.currentIndex + 1
  if (nextIndex >= state.problems.length) return { ...state, phase: 'finished', typedAnswer: '' }
  return { ...state, currentIndex: nextIndex, phase: 'answering', typedAnswer: '', givenAnswersForCurrent: [] }
}

export function exerciseReducer(state: ExerciseState, action: ExerciseAction): ExerciseState {
  switch (action.type) {
    case 'typeDigit':
      return typeDigit(state, action.digit)
    case 'eraseDigit':
      return isWaitingForAnswer(state) ? { ...state, typedAnswer: state.typedAnswer.slice(0, -1) } : state
    case 'submitAnswer':
      return submitAnswer(state)
    case 'continueToNextProblem':
      return continueToNextProblem(state)
  }
}

export interface ExerciseSummary {
  readonly totalCount: number
  readonly firstTryCorrectCount: number
  /** Správně vyřešené příklady včetně těch na další pokus. */
  readonly solvedCount: number
  readonly bestFirstTryStreak: number
  readonly stars: StarRating
  /** Příklady, které dítě nevyřešilo napoprvé – podklad pro „Procvičit chyby“. */
  readonly mistakenProblems: readonly ArithmeticProblem[]
}

export function summarizeExercise(state: ExerciseState): ExerciseSummary {
  const firstTryCorrectCount = state.outcomes.filter((outcome) => outcome.solvedOnFirstTry).length
  return {
    totalCount: state.problems.length,
    firstTryCorrectCount,
    solvedCount: state.outcomes.filter((outcome) => outcome.solved).length,
    bestFirstTryStreak: state.bestFirstTryStreak,
    stars: calculateStarRating(firstTryCorrectCount, state.problems.length),
    mistakenProblems: state.outcomes.filter((outcome) => !outcome.solvedOnFirstTry).map((outcome) => outcome.problem),
  }
}

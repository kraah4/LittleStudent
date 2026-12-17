import { describe, it, expect } from 'vitest'
import type { ArithmeticProblem } from './types'
import type { ExerciseAction, ExerciseState } from './exerciseSession'
import {
  MAX_ATTEMPTS_PER_PROBLEM,
  createExerciseState,
  exerciseReducer,
  getCurrentProblem,
  getRemainingAttempts,
  isAnswerComplete,
  summarizeExercise,
} from './exerciseSession'

const PROBLEMS: readonly ArithmeticProblem[] = [
  { left: 1, operation: '+', right: 1, answer: 2 },
  { left: 3, operation: '+', right: 1, answer: 4 },
  { left: 5, operation: '-', right: 2, answer: 3 },
]

function run(state: ExerciseState, ...actions: ExerciseAction[]): ExerciseState {
  return actions.reduce(exerciseReducer, state)
}

const type = (digit: number): ExerciseAction => ({ type: 'typeDigit', digit })
const submit: ExerciseAction = { type: 'submitAnswer' }
const next: ExerciseAction = { type: 'continueToNextProblem' }
const erase: ExerciseAction = { type: 'eraseDigit' }

/** Odpoví na aktuální příklad: napoprvé správně. */
function solveCorrectly(state: ExerciseState): ExerciseState {
  return run(state, type(getCurrentProblem(state).answer), submit)
}

/** Vyčerpá všechny pokusy špatnou odpovědí (výsledek + 1 není správně). */
function failAllAttempts(state: ExerciseState): ExerciseState {
  const wrong = (getCurrentProblem(state).answer + 1) % 10
  const wrongAttempts: ExerciseAction[] = Array.from({ length: MAX_ATTEMPTS_PER_PROBLEM }, () => [type(wrong), submit]).flat()
  return run(state, ...wrongAttempts)
}

describe('createExerciseState', () => {
  it('začíná ve fázi answering na prvním příkladu', () => {
    const state = createExerciseState(PROBLEMS)
    expect(state.phase).toBe('answering')
    expect(state.currentIndex).toBe(0)
    expect(state.typedAnswer).toBe('')
    expect(state.maxAnswerDigits).toBe(1)
  })

  it('vyhodí chybu pro prázdnou sadu', () => {
    expect(() => createExerciseState([])).toThrow()
  })

  it('počet číslic odvodí z největšího výsledku', () => {
    const state = createExerciseState([...PROBLEMS, { left: 5, operation: '+', right: 5, answer: 10 }])
    expect(state.maxAnswerDigits).toBe(2)
  })
})

describe('průběh cvičení', () => {
  it('správně napoprvé: fáze correct, solvedOnFirstTry true, série roste', () => {
    const state = solveCorrectly(createExerciseState(PROBLEMS))
    expect(state.phase).toBe('correct')
    expect(state.outcomes).toHaveLength(1)
    expect(state.outcomes[0]?.solvedOnFirstTry).toBe(true)
    expect(state.firstTryStreak).toBe(1)
  })

  it('špatně a pak správně: retrying -> correct, solvedOnFirstTry false, série na 0', () => {
    let state = solveCorrectly(createExerciseState(PROBLEMS))
    state = run(state, next)
    expect(state.firstTryStreak).toBe(1)
    state = run(state, type(9), submit)
    expect(state.phase).toBe('retrying')
    expect(state.typedAnswer).toBe('')
    state = run(state, type(4), submit)
    expect(state.phase).toBe('correct')
    expect(state.outcomes[1]?.solvedOnFirstTry).toBe(false)
    expect(state.outcomes[1]?.givenAnswers).toEqual([9, 4])
    expect(state.firstTryStreak).toBe(0)
  })

  it('třikrát špatně: revealed, výsledek nevyřešen, série na 0', () => {
    const state = failAllAttempts(createExerciseState(PROBLEMS))
    expect(state.phase).toBe('revealed')
    expect(state.outcomes[0]?.solvedOnFirstTry).toBe(false)
    expect(state.outcomes[0]?.solved).toBe(false)
    expect(state.outcomes[0]?.givenAnswers).toHaveLength(MAX_ATTEMPTS_PER_PROBLEM)
    expect(state.firstTryStreak).toBe(0)
  })

  it('dvakrát špatně zůstává v retrying, výsledek se ještě neprozradí', () => {
    const state = run(createExerciseState(PROBLEMS), type(9), submit, type(9), submit)
    expect(state.phase).toBe('retrying')
    expect(state.outcomes).toHaveLength(0)
  })

  it('špatně, špatně, správně: correct, ne napoprvé, ale vyřešeno', () => {
    const state = run(createExerciseState(PROBLEMS), type(9), submit, type(9), submit, type(2), submit)
    expect(state.phase).toBe('correct')
    expect(state.outcomes[0]?.solvedOnFirstTry).toBe(false)
    expect(state.outcomes[0]?.solved).toBe(true)
    expect(state.outcomes[0]?.givenAnswers).toEqual([9, 9, 2])
  })

  it('správná odpověď napoprvé má solved true', () => {
    const state = solveCorrectly(createExerciseState(PROBLEMS))
    expect(state.outcomes[0]?.solved).toBe(true)
  })

  it('getRemainingAttempts odpočítává 3 -> 2 -> 1', () => {
    let state = createExerciseState(PROBLEMS)
    expect(getRemainingAttempts(state)).toBe(3)
    state = run(state, type(9), submit)
    expect(getRemainingAttempts(state)).toBe(2)
    state = run(state, type(9), submit)
    expect(getRemainingAttempts(state)).toBe(1)
  })

  it('getRemainingAttempts se u dalšího příkladu obnoví', () => {
    const state = run(failAllAttempts(createExerciseState(PROBLEMS)), next)
    expect(getRemainingAttempts(state)).toBe(MAX_ATTEMPTS_PER_PROBLEM)
  })

  it('bestFirstTryStreak si pamatuje maximum i po přerušení série', () => {
    let state = createExerciseState(PROBLEMS)
    state = run(solveCorrectly(state), next)
    state = run(solveCorrectly(state), next)
    expect(state.bestFirstTryStreak).toBe(2)
    state = failAllAttempts(state)
    expect(state.firstTryStreak).toBe(0)
    expect(state.bestFirstTryStreak).toBe(2)
  })

  it('continueToNextProblem posune index a vyčistí vstup', () => {
    const state = run(solveCorrectly(createExerciseState(PROBLEMS)), next)
    expect(state.currentIndex).toBe(1)
    expect(state.phase).toBe('answering')
    expect(state.typedAnswer).toBe('')
    expect(state.givenAnswersForCurrent).toEqual([])
  })

  it('po posledním příkladu přejde do finished', () => {
    let state = createExerciseState(PROBLEMS)
    for (let i = 0; i < PROBLEMS.length; i++) state = run(solveCorrectly(state), next)
    expect(state.phase).toBe('finished')
    expect(state.outcomes).toHaveLength(PROBLEMS.length)
  })

  it('continueToNextProblem se ignoruje, dokud příklad není vyřešen', () => {
    const state = createExerciseState(PROBLEMS)
    expect(run(state, next)).toBe(state)
    const retrying = run(state, type(9), submit)
    expect(run(retrying, next)).toBe(retrying)
  })

  it('po finished se nic nemění', () => {
    let state = createExerciseState([PROBLEMS[0] as ArithmeticProblem])
    state = run(solveCorrectly(state), next)
    expect(state.phase).toBe('finished')
    expect(run(state, type(2), submit, erase, next)).toEqual(state)
  })
})

describe('zadávání číslic', () => {
  it('u jednociferných výsledků druhá číslice přepíše první', () => {
    const state = run(createExerciseState(PROBLEMS), type(3), type(7))
    expect(state.typedAnswer).toBe('7')
  })

  it('prázdný vstup se neodešle', () => {
    const state = createExerciseState(PROBLEMS)
    expect(run(state, submit)).toBe(state)
  })

  it('psaní a mazání se ignoruje mimo answering/retrying', () => {
    const correct = solveCorrectly(createExerciseState(PROBLEMS))
    expect(run(correct, type(5))).toBe(correct)
    expect(run(correct, erase)).toBe(correct)
    expect(run(correct, submit)).toBe(correct)
    const revealed = failAllAttempts(createExerciseState(PROBLEMS))
    expect(run(revealed, type(5))).toBe(revealed)
    expect(run(revealed, erase)).toBe(revealed)
  })

  it('neplatné číslice se ignorují', () => {
    const state = createExerciseState(PROBLEMS)
    expect(run(state, type(10))).toBe(state)
    expect(run(state, type(-1))).toBe(state)
    expect(run(state, type(1.5))).toBe(state)
  })

  it('eraseDigit smaže poslední číslici', () => {
    const state = run(createExerciseState(PROBLEMS), type(3), erase)
    expect(state.typedAnswer).toBe('')
  })

  describe('výsledky do 10 (dvě číslice)', () => {
    const twoDigitProblems: readonly ArithmeticProblem[] = [{ left: 5, operation: '+', right: 5, answer: 10 }, ...PROBLEMS]

    it('povolí nejvýš 2 číslice', () => {
      const state = run(createExerciseState(twoDigitProblems), type(1), type(0), type(5))
      expect(state.typedAnswer).toBe('10')
    })

    it('nová číslice nahradí úvodní nulu', () => {
      const state = run(createExerciseState(twoDigitProblems), type(0), type(7))
      expect(state.typedAnswer).toBe('7')
    })

    it('desítku lze odeslat jako správnou odpověď', () => {
      const state = run(createExerciseState(twoDigitProblems), type(1), type(0), submit)
      expect(state.phase).toBe('correct')
      expect(state.outcomes[0]?.solvedOnFirstTry).toBe(true)
    })
  })
})

describe('summarizeExercise', () => {
  it('spočítá napoprvé správné, hvězdy a chybné příklady', () => {
    let state = createExerciseState(PROBLEMS)
    state = run(solveCorrectly(state), next) // 1. napoprvé
    state = run(failAllAttempts(state), next) // 2. nevyřešeno
    state = run(state, type(9), submit, type(3), submit, next) // 3. napodruhé
    const summary = summarizeExercise(state)
    expect(summary.totalCount).toBe(3)
    expect(summary.firstTryCorrectCount).toBe(1)
    expect(summary.solvedCount).toBe(2)
    expect(summary.bestFirstTryStreak).toBe(1)
    expect(summary.stars).toBe(0)
    expect(summary.mistakenProblems).toEqual([PROBLEMS[1], PROBLEMS[2]])
  })

  it('samé správné odpovědi dávají 3 hvězdy a žádné chyby', () => {
    let state = createExerciseState(PROBLEMS)
    for (let i = 0; i < PROBLEMS.length; i++) state = run(solveCorrectly(state), next)
    const summary = summarizeExercise(state)
    expect(summary.firstTryCorrectCount).toBe(3)
    expect(summary.solvedCount).toBe(3)
    expect(summary.bestFirstTryStreak).toBe(3)
    expect(summary.stars).toBe(3)
    expect(summary.mistakenProblems).toEqual([])
  })
})

describe('isAnswerComplete', () => {
  const TWO_DIGIT: readonly ArithmeticProblem[] = [{ left: 6, operation: '+', right: 6, answer: 12 }]

  it('jednociferný výsledek je hotový po jedné číslici', () => {
    const state = createExerciseState(PROBLEMS)
    expect(isAnswerComplete(state)).toBe(false)
    expect(isAnswerComplete(run(state, type(5)))).toBe(true)
  })

  it('u dvojciferného výsledku čeká na druhou číslici, i když je první správně', () => {
    const state = createExerciseState(TWO_DIGIT)
    expect(isAnswerComplete(run(state, type(1)))).toBe(false)
    expect(isAnswerComplete(run(state, type(1), type(2)))).toBe(true)
  })

  it('po kontrole už není co odeslat', () => {
    const state = run(createExerciseState(PROBLEMS), type(2), submit)
    expect(isAnswerComplete(state)).toBe(false)
  })
})

import { describe, it, expect } from 'vitest'
import {
  MAX_CHOICE_ATTEMPTS,
  choiceReducer,
  createChoiceState,
  summarizeChoiceGame,
  type ChoiceRound,
} from './choiceSession'

const rounds: ChoiceRound[] = [
  { targetId: 'a', optionIds: ['a', 'b', 'c', 'd'] },
  { targetId: 'b', optionIds: ['a', 'b', 'c', 'd'] },
  { targetId: 'c', optionIds: ['a', 'b', 'c', 'd'] },
]

describe('createChoiceState – maxAttempts', () => {
  it('výchozí počet pokusů je MAX_CHOICE_ATTEMPTS', () => {
    expect(createChoiceState(rounds).maxAttempts).toBe(MAX_CHOICE_ATTEMPTS)
  })

  it('s jedním pokusem vede první chyba rovnou na odhalení odpovědi', () => {
    const state = choiceReducer(createChoiceState(rounds, 1), { type: 'chooseOption', optionId: 'b' })
    expect(state.phase).toBe('revealed')
    expect(state.outcomes).toEqual([{ targetId: 'a', solvedOnFirstTry: false, solved: false }])
    expect(state.firstTryStreak).toBe(0)
  })

  it('s jedním pokusem správná odpověď napoprvé projde', () => {
    const state = choiceReducer(createChoiceState(rounds, 1), { type: 'chooseOption', optionId: 'a' })
    expect(state.phase).toBe('correct')
  })

  it('se třemi pokusy se odhalí až třetí chybou', () => {
    let state = createChoiceState(rounds, 3)
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'b' })
    expect(state.phase).toBe('retrying')
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'c' })
    expect(state.phase).toBe('retrying')
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'd' })
    expect(state.phase).toBe('revealed')
  })

  it('méně než jeden pokus vyhodí chybu', () => {
    expect(() => createChoiceState(rounds, 0)).toThrow()
  })
})

describe('summarizeChoiceGame – mistakenRoundIndexes', () => {
  it('obsahuje pořadí kol, která nebyla vyřešena napoprvé', () => {
    let state = createChoiceState(rounds, 2)
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'a' })
    state = choiceReducer(state, { type: 'continueToNextRound' })
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'a' })
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'b' })
    state = choiceReducer(state, { type: 'continueToNextRound' })
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'a' })
    state = choiceReducer(state, { type: 'chooseOption', optionId: 'b' })
    state = choiceReducer(state, { type: 'continueToNextRound' })
    expect(summarizeChoiceGame(state).mistakenRoundIndexes).toEqual([1, 2])
  })

  it('je prázdné, když je vše napoprvé', () => {
    let state = createChoiceState(rounds)
    for (const optionId of ['a', 'b', 'c']) {
      state = choiceReducer(state, { type: 'chooseOption', optionId })
      state = choiceReducer(state, { type: 'continueToNextRound' })
    }
    expect(summarizeChoiceGame(state).mistakenRoundIndexes).toEqual([])
  })
})

import { describe, it, expect } from 'vitest'
import { calculateStarRating } from './scoring'

describe('calculateStarRating', () => {
  it.each([
    [20, 3],
    [19, 3],
    [18, 2],
    [15, 2],
    [14, 1],
    [10, 1],
    [9, 0],
    [0, 0],
  ])('z 20 příkladů napoprvé %i dává %i hvězd', (correct, stars) => {
    expect(calculateStarRating(correct, 20)).toBe(stars)
  })

  it('pro prázdnou sadu vrátí 0 hvězd (bez dělení nulou)', () => {
    expect(calculateStarRating(0, 0)).toBe(0)
  })

  it('prahy fungují i pro jinou délku sady', () => {
    expect(calculateStarRating(10, 10)).toBe(3)
    expect(calculateStarRating(8, 10)).toBe(2)
    expect(calculateStarRating(5, 10)).toBe(1)
    expect(calculateStarRating(4, 10)).toBe(0)
  })
})

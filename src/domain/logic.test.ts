import { describe, it, expect } from 'vitest'
import {
  generateCircleQuarterQuestions,
  generateLatinGrid,
  generateSequence,
  generateShadowQuestions,
  isLatinGrid,
  logicPictureId,
  logicSymbolId,
  quarterPieceId,
  type LogicPicture,
  type LogicSymbol,
} from './logic'
import type { LatinGridQuizRules } from './types'

/** Deterministický generátor (mulberry32), aby testy nebyly náhodně nestabilní. */
function createSeededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEEDS = Array.from({ length: 200 }, (_, index) => index + 1)

const SIZES: readonly (3 | 4)[] = [3, 4]
const SYMBOL_SETS: readonly LatinGridQuizRules['symbolSet'][] = ['shapes', 'colored-shapes', 'arrows']
const ALL_RULES: LatinGridQuizRules[] = SIZES.flatMap((size) =>
  SYMBOL_SETS.map((symbolSet): LatinGridQuizRules => ({ kind: 'latin-grid', size, symbolSet })),
)

describe('logicSymbolId / logicPictureId', () => {
  it('rozliší symboly lišící se jedinou vlastností', () => {
    const base: LogicSymbol = { shape: 'arrow', color: 'yellow', outline: false, rotation: 0 }
    const variants: LogicSymbol[] = [
      base,
      { ...base, color: 'red' },
      { ...base, outline: true },
      { ...base, rotation: 90 },
      { ...base, disc: 'dark' },
      { ...base, disc: 'grey' },
    ]
    expect(new Set(variants.map(logicSymbolId)).size).toBe(variants.length)
  })

  it('emoji a symbol nemohou mít stejné id', () => {
    const emoji: LogicPicture = { kind: 'emoji', emoji: '🍎' }
    const symbol: LogicPicture = { kind: 'symbol', symbol: { shape: 'circle', color: 'red', outline: false, rotation: 0 } }
    expect(logicPictureId(emoji)).not.toBe(logicPictureId(symbol))
  })
})

describe('isLatinGrid', () => {
  const a: LogicSymbol = { shape: 'circle', color: 'blue', outline: false, rotation: 0 }
  const b: LogicSymbol = { shape: 'square', color: 'green', outline: false, rotation: 0 }

  it('přijme platný čtverec i s prázdnou buňkou', () => {
    expect(isLatinGrid(2, [a, b, b, null])).toBe(true)
  })

  it('odmítne duplicitu v řádku', () => {
    expect(isLatinGrid(2, [a, a, b, b])).toBe(false)
  })

  it('odmítne duplicitu ve sloupci', () => {
    expect(isLatinGrid(2, [a, b, a, b])).toBe(false)
  })
})

describe('generateLatinGrid', () => {
  for (const rules of ALL_RULES) {
    describe(`${rules.symbolSet} ${rules.size}×${rules.size}`, () => {
      it('má právě jednu prázdnou buňku a po doplnění správné odpovědi je to latinský čtverec', () => {
        for (const seed of SEEDS) {
          const grid = generateLatinGrid(rules, createSeededRandom(seed))
          expect(grid.cells).toHaveLength(rules.size * rules.size)
          const emptyIndexes = grid.cells.flatMap((cell, index) => (cell === null ? [index] : []))
          expect(emptyIndexes).toHaveLength(1)
          const full = grid.cells.map((cell) => cell ?? grid.correct)
          expect(isLatinGrid(rules.size, full)).toBe(true)
          // Každý symbol musí být v plném čtverci přesně size-krát, jinak by nebyl latinský.
          const counts = new Map<string, number>()
          for (const cell of full) counts.set(logicSymbolId(cell), (counts.get(logicSymbolId(cell)) ?? 0) + 1)
          expect(counts.size).toBe(rules.size)
          for (const count of counts.values()) expect(count).toBe(rules.size)
        }
      })

      it('možnosti jsou unikátní, obsahují správnou právě jednou a je jich 3 až 4', () => {
        for (const seed of SEEDS) {
          const grid = generateLatinGrid(rules, createSeededRandom(seed))
          const ids = grid.options.map(logicSymbolId)
          expect(new Set(ids).size).toBe(ids.length)
          expect(ids.filter((id) => id === logicSymbolId(grid.correct))).toHaveLength(1)
          expect(ids.length).toBeGreaterThanOrEqual(3)
          expect(ids.length).toBeLessThanOrEqual(4)
        }
      })
    })
  }

  it('sada tvarů 3×3 má jen 3 možnosti, protože víc symbolů v tabulce není', () => {
    for (const seed of SEEDS) {
      const grid = generateLatinGrid({ kind: 'latin-grid', size: 3, symbolSet: 'shapes' }, createSeededRandom(seed))
      expect(grid.options).toHaveLength(3)
    }
  })

  it('u barevných tvarů je mezi možnostmi chyták se stejným tvarem, ale jinou barvou či obrysem', () => {
    for (const rules of ALL_RULES.filter((candidate) => candidate.symbolSet === 'colored-shapes')) {
      for (const seed of SEEDS) {
        const { options, correct } = generateLatinGrid(rules, createSeededRandom(seed))
        const lookalikes = options.filter(
          (option) =>
            option.shape === correct.shape &&
            logicSymbolId(option) !== logicSymbolId(correct) &&
            (option.color !== correct.color || option.outline !== correct.outline),
        )
        expect(lookalikes.length).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('u šipek je mezi možnostmi chyták lišící se jen podkladem nebo natočením', () => {
    for (const rules of ALL_RULES.filter((candidate) => candidate.symbolSet === 'arrows')) {
      for (const seed of SEEDS) {
        const { options, correct } = generateLatinGrid(rules, createSeededRandom(seed))
        const lookalikes = options.filter((option) => {
          if (logicSymbolId(option) === logicSymbolId(correct)) return false
          const discDiffers = option.disc !== correct.disc
          const rotationDiffers = option.rotation !== correct.rotation
          return discDiffers !== rotationDiffers
        })
        expect(lookalikes.length).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('je pro stejný seed opakovatelný', () => {
    const rules: LatinGridQuizRules = { kind: 'latin-grid', size: 4, symbolSet: 'colored-shapes' }
    expect(generateLatinGrid(rules, createSeededRandom(7))).toEqual(generateLatinGrid(rules, createSeededRandom(7)))
  })
})

describe('generateSequence', () => {
  const LEVELS = ['easy', 'harder'] as const

  for (const level of LEVELS) {
    it(`${level}: správná odpověď je mezi 4 unikátními možnostmi právě jednou`, () => {
      for (const seed of SEEDS) {
        const sequence = generateSequence({ kind: 'sequence', level }, createSeededRandom(seed))
        const ids = sequence.options.map(logicPictureId)
        expect(ids).toHaveLength(4)
        expect(new Set(ids).size).toBe(4)
        expect(ids.filter((id) => id === logicPictureId(sequence.correct))).toHaveLength(1)
      }
    })
  }

  it('easy: řada s odpovědí se opakuje s periodou 2 nebo 3', () => {
    for (const seed of SEEDS) {
      const { items, correct } = generateSequence({ kind: 'sequence', level: 'easy' }, createSeededRandom(seed))
      const full = [...items, correct].map(logicPictureId)
      const hasPeriod = [2, 3].some((period) => full.every((id, index) => index < period || id === full[index - period]))
      expect(hasPeriod).toBe(true)
    }
  })

  it('ukazuje aspoň 5 obrázků, aby se vzor dal poznat', () => {
    for (const level of LEVELS) {
      for (const seed of SEEDS) {
        expect(generateSequence({ kind: 'sequence', level }, createSeededRandom(seed)).items.length).toBeGreaterThanOrEqual(5)
      }
    }
  })

  it('harder: otáčející se šipka pokračuje stejným krokem', () => {
    let rotationSequences = 0
    for (const seed of SEEDS) {
      const { items, correct } = generateSequence({ kind: 'sequence', level: 'harder' }, createSeededRandom(seed))
      const rotations = [...items, correct].map((picture) => (picture.kind === 'symbol' ? picture.symbol.rotation : null))
      if (rotations.some((rotation) => rotation === null)) continue
      rotationSequences++
      const step = ((rotations[1] as number) - (rotations[0] as number) + 360) % 360
      for (let index = 1; index < rotations.length; index++) {
        expect(((rotations[index] as number) - (rotations[index - 1] as number) + 360) % 360).toBe(step)
      }
    }
    // Při 200 seedech a pravděpodobnosti 30 % se rotační řada musí objevit, jinak je větev nedostupná.
    expect(rotationSequences).toBeGreaterThan(0)
  })
})

describe('generateShadowQuestions', () => {
  it('vrací požadovaný počet otázek', () => {
    expect(generateShadowQuestions(10, createSeededRandom(1))).toHaveLength(10)
  })

  it('správné emoji je mezi 4 unikátními možnostmi', () => {
    for (const seed of SEEDS) {
      for (const question of generateShadowQuestions(10, createSeededRandom(seed))) {
        expect(question.options).toHaveLength(4)
        expect(new Set(question.options).size).toBe(4)
        expect(question.options).toContain(question.emoji)
      }
    }
  })

  it('střídá obrázek a stín', () => {
    const questions = generateShadowQuestions(8, createSeededRandom(3))
    questions.forEach((question, index) => expect(question.shownAs).toBe(index % 2 === 0 ? 'picture' : 'shadow'))
  })

  it('nezadá stejnou věc dvakrát za sebou', () => {
    for (const seed of SEEDS) {
      const questions = generateShadowQuestions(30, createSeededRandom(seed))
      for (let index = 1; index < questions.length; index++) {
        expect(questions[index]?.emoji).not.toBe(questions[index - 1]?.emoji)
      }
    }
  })
})

describe('generateCircleQuarterQuestions', () => {
  it('správná čtvrtka je mezi unikátními možnostmi právě jednou', () => {
    for (const seed of SEEDS) {
      for (const question of generateCircleQuarterQuestions(8, createSeededRandom(seed))) {
        const ids = question.options.map(quarterPieceId)
        const correctId = quarterPieceId({ designId: question.designId, quarter: question.missingQuarter })
        expect(new Set(ids).size).toBe(ids.length)
        expect(ids.filter((id) => id === correctId)).toHaveLength(1)
      }
    }
  })

  it('mezi chytáky je stejný obrázek jiné čtvrtky i cizí obrázek stejné čtvrtky', () => {
    for (const seed of SEEDS) {
      for (const question of generateCircleQuarterQuestions(8, createSeededRandom(seed))) {
        const wrongQuarter = question.options.filter(
          (piece) => piece.designId === question.designId && piece.quarter !== question.missingQuarter,
        )
        const wrongDesign = question.options.filter(
          (piece) => piece.designId !== question.designId && piece.quarter === question.missingQuarter,
        )
        expect(wrongQuarter.length).toBeGreaterThanOrEqual(1)
        expect(wrongDesign.length).toBeGreaterThanOrEqual(1)
      }
    }
  })

  it('nezadá stejný obrázek dvakrát za sebou', () => {
    for (const seed of SEEDS) {
      const questions = generateCircleQuarterQuestions(20, createSeededRandom(seed))
      for (let index = 1; index < questions.length; index++) {
        expect(questions[index]?.designId).not.toBe(questions[index - 1]?.designId)
      }
    }
  })
})

import { drawFromDeck, shuffle, type RandomSource } from './problemGenerator'
import type { LatinGridQuizRules, SequenceQuizRules } from './types'

/**
 * Logické úlohy podle ukázek Logické olympiády (kategorie MŠ a A1). Všechno se generuje,
 * aby se úlohy neopakovaly a dítě se je nenaučilo nazpaměť.
 */

export type LogicShape = 'circle' | 'triangle' | 'square' | 'heart' | 'star' | 'arrow'
export type LogicColor = 'red' | 'blue' | 'yellow' | 'green' | 'purple' | 'orange'
export type LogicRotation = 0 | 90 | 180 | 270

export interface LogicSymbol {
  readonly shape: LogicShape
  readonly color: LogicColor
  /** Jen obrys – chyták „stejný tvar, ale jinak nakreslený“ jako v olympiádě. */
  readonly outline: boolean
  readonly rotation: LogicRotation
  /** Kulatý podklad (tmavý / šedý) u šipek z úloh A1. */
  readonly disc?: 'dark' | 'grey'
}

export function logicSymbolId(symbol: LogicSymbol): string {
  return [symbol.shape, symbol.color, symbol.outline ? 'o' : 'f', symbol.rotation, symbol.disc ?? '-'].join('.')
}

export type LogicPicture = { readonly kind: 'emoji'; readonly emoji: string } | { readonly kind: 'symbol'; readonly symbol: LogicSymbol }

export function logicPictureId(picture: LogicPicture): string {
  return picture.kind === 'emoji' ? `e:${picture.emoji}` : `s:${logicSymbolId(picture.symbol)}`
}

function symbol(shape: LogicShape, color: LogicColor, extra: Partial<Omit<LogicSymbol, 'shape' | 'color'>> = {}): LogicSymbol {
  return { shape, color, outline: false, rotation: 0, ...extra }
}

function pickRandom<T>(items: readonly T[], random: RandomSource): T {
  return items[Math.floor(random() * items.length)] as T
}

const OPTION_COUNT = 4

/** Doplní správnou odpověď chytáky (bez duplicit) a zamíchá je. */
function buildOptions<T>(correct: T, distractors: readonly T[], idOf: (item: T) => string, random: RandomSource): T[] {
  const seen = new Set([idOf(correct)])
  const unique: T[] = []
  for (const item of distractors) {
    const id = idOf(item)
    if (seen.has(id)) continue
    seen.add(id)
    unique.push(item)
  }
  return shuffle([correct, ...unique.slice(0, OPTION_COUNT - 1)], random)
}

// ---------------------------------------------------------------------------
// Doplň tabulku (latinský čtverec)
// ---------------------------------------------------------------------------

export interface LatinGridQuestionData {
  readonly size: 3 | 4
  /** Buňky po řádcích; null je políčko s otazníkem. */
  readonly cells: readonly (LogicSymbol | null)[]
  readonly options: readonly LogicSymbol[]
  readonly correct: LogicSymbol
}

const BASIC_SHAPES: readonly LogicSymbol[] = [
  symbol('circle', 'blue'),
  symbol('triangle', 'yellow'),
  symbol('square', 'green'),
  symbol('heart', 'red'),
]

/** Tvary, které mají v tabulce i v chytácích víc barev – dítě musí hlídat tvar i barvu. */
const COLORED_SHAPES: readonly LogicShape[] = ['circle', 'triangle', 'square', 'heart', 'star']
const GRID_COLORS: readonly LogicColor[] = ['red', 'blue', 'yellow', 'green', 'purple']

const ARROW_ROTATIONS: readonly LogicRotation[] = [0, 90, 180, 270]

function pickGridSymbols(rules: LatinGridQuizRules, random: RandomSource): LogicSymbol[] {
  switch (rules.symbolSet) {
    case 'shapes':
      return shuffle(BASIC_SHAPES, random).slice(0, rules.size)
    case 'colored-shapes': {
      const shapes = shuffle(COLORED_SHAPES, random).slice(0, rules.size)
      const colors = shuffle(GRID_COLORS, random)
      return shapes.map((shape, index) => symbol(shape, colors[index % colors.length] as LogicColor))
    }
    case 'arrows': {
      // Jako v A1: šipky se liší směrem i podkladem, takže nestačí hlídat jen jedno.
      const rotations = shuffle(ARROW_ROTATIONS, random)
      return Array.from({ length: rules.size }, (_, index) =>
        symbol('arrow', 'yellow', { rotation: rotations[index % 4] as LogicRotation, disc: index % 2 === 0 ? 'dark' : 'grey' }),
      )
    }
  }
}

/** Chytáky, které se od správného symbolu liší jen jednou vlastností. */
function nearMisses(correct: LogicSymbol, rules: LatinGridQuizRules, random: RandomSource): LogicSymbol[] {
  switch (rules.symbolSet) {
    case 'shapes':
      return []
    case 'colored-shapes': {
      const otherColor = pickRandom(GRID_COLORS.filter((color) => color !== correct.color), random)
      return shuffle([{ ...correct, color: otherColor }, { ...correct, outline: true }], random)
    }
    case 'arrows': {
      const otherDisc = correct.disc === 'dark' ? 'grey' : 'dark'
      const otherRotation = pickRandom(ARROW_ROTATIONS.filter((rotation) => rotation !== correct.rotation), random)
      return shuffle([{ ...correct, disc: otherDisc }, { ...correct, rotation: otherRotation }], random)
    }
  }
}

export function generateLatinGrid(rules: LatinGridQuizRules, random: RandomSource = Math.random): LatinGridQuestionData {
  const { size } = rules
  const symbols = pickGridSymbols(rules, random)
  // Cyklický čtverec s náhodně proházenými řádky a sloupci je pořád latinský a nevypadá pravidelně.
  const rowOrder = shuffle(Array.from({ length: size }, (_, index) => index), random)
  const columnOrder = shuffle(Array.from({ length: size }, (_, index) => index), random)
  const grid = rowOrder.flatMap((row) => columnOrder.map((column) => symbols[(row + column) % size] as LogicSymbol))
  const missingIndex = Math.floor(random() * grid.length)
  const correct = grid[missingIndex] as LogicSymbol
  const otherGridSymbols = shuffle(
    symbols.filter((item) => logicSymbolId(item) !== logicSymbolId(correct)),
    random,
  )
  const distractors = [...nearMisses(correct, rules, random), ...otherGridSymbols]
  return {
    size,
    cells: grid.map((cell, index) => (index === missingIndex ? null : cell)),
    options: buildOptions(correct, distractors, logicSymbolId, random),
    correct,
  }
}

/** Kontrola pro testy: v každém řádku i sloupci je každý symbol nejvýš jednou. */
export function isLatinGrid(size: number, cells: readonly (LogicSymbol | null)[]): boolean {
  for (let line = 0; line < size; line++) {
    const row = new Set<string>()
    const column = new Set<string>()
    for (let position = 0; position < size; position++) {
      const rowCell = cells[line * size + position]
      const columnCell = cells[position * size + line]
      if (rowCell) {
        if (row.has(logicSymbolId(rowCell))) return false
        row.add(logicSymbolId(rowCell))
      }
      if (columnCell) {
        if (column.has(logicSymbolId(columnCell))) return false
        column.add(logicSymbolId(columnCell))
      }
    }
  }
  return true
}

// ---------------------------------------------------------------------------
// Co bude dál? (řady)
// ---------------------------------------------------------------------------

export interface SequenceQuestionData {
  readonly items: readonly LogicPicture[]
  readonly options: readonly LogicPicture[]
  readonly correct: LogicPicture
}

/** Vzory se zapisují písmeny; každé písmeno dostane jiný obrázek. */
const EASY_PATTERNS: readonly string[] = ['AB', 'AAB', 'ABB', 'ABC']
const HARDER_PATTERNS: readonly string[] = ['AABB', 'ABCC', 'AABC', 'ABAC', 'ABCB']

const SEQUENCE_EMOJI_GROUPS: readonly (readonly string[])[] = [
  ['🍎', '🍐', '🍋', '🍊', '🍇'],
  ['🔴', '🔵', '🟡', '🟢', '🟣'],
  ['🐶', '🐱', '🐭', '🐰', '🐻'],
  ['⭐', '🌙', '☀️', '☁️', '⚡'],
  ['🚗', '🚌', '🚲', '🚂', '✈️'],
]

function generatePatternSequence(patterns: readonly string[], random: RandomSource): SequenceQuestionData {
  const pattern = pickRandom(patterns, random)
  const letters = [...new Set(pattern)]
  const group = shuffle(pickRandom(SEQUENCE_EMOJI_GROUPS, random), random)
  const emojiOf = (letter: string) => group[letters.indexOf(letter)] as string
  // Aspoň dvě celá opakování vzoru, aby se dal vzor poznat, a pak kus dalšího.
  const shownLength = Math.max(pattern.length * 2 + 1, 6) + Math.floor(random() * 2)
  const sequence = Array.from({ length: shownLength + 1 }, (_, index) => emojiOf(pattern[index % pattern.length] as string))
  const correctEmoji = sequence[shownLength] as string
  const toPicture = (emoji: string): LogicPicture => ({ kind: 'emoji', emoji })
  const distractors = shuffle(group.filter((emoji) => emoji !== correctEmoji), random)
    // Nejdřív obrázky z řady (opravdové chytáky), pak jeden úplně cizí.
    .sort((first, second) => Number(sequence.includes(second)) - Number(sequence.includes(first)))
  return {
    items: sequence.slice(0, shownLength).map(toPicture),
    correct: toPicture(correctEmoji),
    options: buildOptions(toPicture(correctEmoji), distractors.map(toPicture), logicPictureId, random),
  }
}

/** Šipka se v každém kroku otočí o čtvrt otáčky – dítě hlídá směr, ne obrázek. */
function generateRotationSequence(random: RandomSource): SequenceQuestionData {
  const step: LogicRotation = random() < 0.5 ? 90 : 270
  const start = pickRandom(ARROW_ROTATIONS, random)
  const color = pickRandom(GRID_COLORS, random)
  const arrowAt = (index: number): LogicPicture => ({
    kind: 'symbol',
    symbol: symbol('arrow', color, { rotation: ((start + step * index) % 360) as LogicRotation }),
  })
  const shownLength = 5
  const items = Array.from({ length: shownLength }, (_, index) => arrowAt(index))
  const correct = arrowAt(shownLength)
  const distractors = ARROW_ROTATIONS.map(
    (rotation): LogicPicture => ({ kind: 'symbol', symbol: symbol('arrow', color, { rotation }) }),
  )
  return { items, correct, options: buildOptions(correct, shuffle(distractors, random), logicPictureId, random) }
}

export function generateSequence(rules: SequenceQuizRules, random: RandomSource = Math.random): SequenceQuestionData {
  if (rules.level === 'easy') return generatePatternSequence(EASY_PATTERNS, random)
  return random() < 0.3 ? generateRotationSequence(random) : generatePatternSequence(HARDER_PATTERNS, random)
}

// ---------------------------------------------------------------------------
// Najdi stín
// ---------------------------------------------------------------------------

/**
 * Stíny se berou z podobných věcí (zvířata se zvířaty), jinak by stačilo poznat
 * „zvíře vs. auto“ a o tvar by vůbec nešlo.
 */
const SHADOW_GROUPS: readonly (readonly string[])[] = [
  ['🐈', '🐕', '🐇', '🐎', '🐄', '🐖', '🐑', '🐿️'],
  ['🚗', '🚕', '🚌', '🚜', '🚒', '🚑', '🛵', '🚲'],
  ['🍎', '🍐', '🍋', '🍊', '🍓', '🍒', '🍌', '🥕'],
  ['☕', '🫖', '🥛', '🍶', '🧃', '🍼'],
  ['🦆', '🐓', '🦉', '🦅', '🐧', '🦜'],
  ['🌳', '🌲', '🌴', '🌵', '🌷', '🌻'],
  ['🔑', '✂️', '🔨', '🪛', '🔧', '🪚'],
]

export interface ShadowQuestionData {
  /** shadow: ukazuje se stín a dítě hledá obrázek; picture: naopak. */
  readonly shownAs: 'shadow' | 'picture'
  readonly emoji: string
  readonly options: readonly string[]
}

export function generateShadowQuestions(questionCount: number, random: RandomSource = Math.random): ShadowQuestionData[] {
  const allEmojis = SHADOW_GROUPS.flat()
  const targets = drawFromDeck(allEmojis, questionCount, (first, second) => first === second, random)
  return targets.map((emoji, index) => {
    const group = SHADOW_GROUPS.find((candidate) => candidate.includes(emoji)) ?? []
    const distractors = shuffle(group.filter((item) => item !== emoji), random)
    return {
      shownAs: index % 2 === 0 ? 'picture' : 'shadow',
      emoji,
      options: buildOptions(emoji, distractors, (item) => item, random),
    }
  })
}

// ---------------------------------------------------------------------------
// Doplň kruh (čtvrtky)
// ---------------------------------------------------------------------------

export type CircleQuarter = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'
export const CIRCLE_QUARTERS: readonly CircleQuarter[] = ['top-left', 'top-right', 'bottom-right', 'bottom-left']

/** Obrázky v kruhu jsou schválně nesouměrné, aby u každé čtvrtky záleželo i na natočení. */
export type CircleDesignId = 'rings' | 'smiley' | 'flower' | 'ball' | 'pizza' | 'clock'
export const CIRCLE_DESIGNS: readonly CircleDesignId[] = ['rings', 'smiley', 'flower', 'ball', 'pizza', 'clock']

export interface QuarterPiece {
  readonly designId: CircleDesignId
  readonly quarter: CircleQuarter
}

export function quarterPieceId(piece: QuarterPiece): string {
  return `${piece.designId}.${piece.quarter}`
}

export interface CircleQuarterQuestionData {
  readonly designId: CircleDesignId
  readonly missingQuarter: CircleQuarter
  readonly options: readonly QuarterPiece[]
}

export function generateCircleQuarterQuestions(
  questionCount: number,
  random: RandomSource = Math.random,
): CircleQuarterQuestionData[] {
  const designs = drawFromDeck(CIRCLE_DESIGNS, questionCount, (first, second) => first === second, random)
  return designs.map((designId) => {
    const missingQuarter = pickRandom(CIRCLE_QUARTERS, random)
    const otherDesign = pickRandom(CIRCLE_DESIGNS.filter((design) => design !== designId), random)
    const otherQuarters = shuffle(CIRCLE_QUARTERS.filter((quarter) => quarter !== missingQuarter), random)
    // Chytáky: správný obrázek, ale jiná čtvrtka (špatně natočená), a cizí obrázek se správným natočením.
    const distractors: QuarterPiece[] = [
      { designId, quarter: otherQuarters[0] as CircleQuarter },
      { designId: otherDesign, quarter: missingQuarter },
      { designId, quarter: otherQuarters[1] as CircleQuarter },
    ]
    const correct: QuarterPiece = { designId, quarter: missingQuarter }
    return { designId, missingQuarter, options: buildOptions(correct, distractors, quarterPieceId, random) }
  })
}

import type { ChoiceRound } from './choiceSession'
import { generateTrainQuestions, type TrainQuestionData } from './trains'
import { CZECH_LETTERS, findConfusableLetters } from './letters'
import {
  generateCircleQuarterQuestions,
  generateLatinGrid,
  generateSequence,
  generateShadowQuestions,
  logicPictureId,
  logicSymbolId,
  quarterPieceId,
  type CircleQuarterQuestionData,
  type LatinGridQuestionData,
  type SequenceQuestionData,
  type ShadowQuestionData,
} from './logic'
import { PEDESTRIAN_QUESTIONS } from './pedestrian'
import { TREE_GROUPS, TREE_PARTS, TREE_SPECIES, type TreeGroup, type TreePhotoKind } from './trees'
import { FOODS, PLANT_PARTS } from './plants'
import { crossesTen, drawFromDeck, shuffle, type RandomSource } from './problemGenerator'
import type {
  ArithmeticOperation,
  ComparisonQuizRules,
  ComparisonSign,
  LetterForm,
  LetterFormsQuizRules,
  PlantPart,
  QuizRules,
  SafetyPictureId,
  TreePart,
} from './types'

/**
 * Otázky, kde dítě vybírá jednu z možností. Každá otázka nese, co se má ukázat, a kterou
 * možnost čeká – vyhodnocení, pokusy a hvězdičky pak řeší společná hra (choiceSession).
 */
export interface ComparisonSide {
  readonly value: number
  /** Příklad místo čísla (3 + 4); value je pak jeho výsledek. */
  readonly expression?: { readonly left: number; readonly operation: ArithmeticOperation; readonly right: number }
}

export type QuizQuestion =
  | {
      readonly kind: 'comparison'
      readonly left: ComparisonSide
      readonly right: ComparisonSide
      /** Obrázek pro skupinky, když se porovnává počet; jinak se ukazují čísla. */
      readonly objectEmoji?: string
      readonly optionIds: readonly ComparisonSign[]
      readonly correctOptionId: ComparisonSign
    }
  | { readonly kind: 'plant-part'; readonly optionIds: readonly PlantPart[]; readonly correctOptionId: PlantPart }
  | {
      readonly kind: 'eaten-part'
      readonly foodId: string
      readonly optionIds: readonly PlantPart[]
      readonly correctOptionId: PlantPart
    }
  | {
      readonly kind: 'letter-forms'
      readonly shownForm: LetterForm
      readonly askedForm: LetterForm
      readonly optionIds: readonly string[]
      readonly correctOptionId: string
    }
  | { readonly kind: 'latin-grid'; readonly grid: LatinGridQuestionData; readonly optionIds: readonly string[]; readonly correctOptionId: string }
  | { readonly kind: 'sequence'; readonly sequence: SequenceQuestionData; readonly optionIds: readonly string[]; readonly correctOptionId: string }
  | { readonly kind: 'shadow'; readonly shadow: ShadowQuestionData; readonly optionIds: readonly string[]; readonly correctOptionId: string }
  | { readonly kind: 'train'; readonly train: TrainQuestionData; readonly optionIds: readonly string[]; readonly correctOptionId: string }
  | {
      readonly kind: 'circle-quarter'
      readonly circle: CircleQuarterQuestionData
      readonly optionIds: readonly string[]
      readonly correctOptionId: string
    }
  | { readonly kind: 'tree-part'; readonly optionIds: readonly TreePart[]; readonly correctOptionId: TreePart }
  | {
      readonly kind: 'tree-group'
      readonly speciesId: string
      readonly optionIds: readonly TreeGroup[]
      readonly correctOptionId: TreeGroup
    }
  | {
      readonly kind: 'tree-fruit'
      /** fruit-to-tree: ukazuje se plod a hledá se strom; tree-to-fruit naopak. */
      readonly direction: 'fruit-to-tree' | 'tree-to-fruit'
      readonly speciesId: string
      readonly optionIds: readonly string[]
      readonly correctOptionId: string
    }
  | {
      readonly kind: 'tree-name'
      readonly photoKind: TreePhotoKind
      readonly optionIds: readonly string[]
      readonly correctOptionId: string
    }
  | {
      readonly kind: 'pedestrian'
      readonly questionId: string
      readonly optionIds: readonly SafetyPictureId[]
      readonly correctOptionId: SafetyPictureId
    }

export const COMPARISON_SIGNS: readonly ComparisonSign[] = ['<', '=', '>']

export function compareNumbers(left: number, right: number): ComparisonSign {
  if (left < right) return '<'
  if (left > right) return '>'
  return '='
}

/**
 * Rovnost je v sadě vzácnější (1 z 5), aby se dítě nenaučilo, že „=“ je bezpečná volba,
 * a zároveň dost častá, aby ji nepřestalo zvažovat.
 */
const SIGN_DECK: readonly ComparisonSign[] = ['<', '>', '<', '>', '=']

const COUNTING_OBJECTS: readonly string[] = ['🍎', '🍓', '🍒', '⭐', '🐞', '🌸', '🍪', '🎈', '🐟', '🥕']

function randomInteger(min: number, max: number, random: RandomSource): number {
  return min + Math.floor(random() * (max - min + 1))
}

function pickRandom<T>(items: readonly T[], random: RandomSource): T {
  return items[Math.floor(random() * items.length)] as T
}

/** Příklad s výsledkem `value`, bez přechodu přes desítku – těžší je tu porovnání, ne počítání. */
function createExpression(value: number, rules: ComparisonQuizRules, random: RandomSource): ComparisonSide | undefined {
  const candidates: ComparisonSide[] = []
  for (let left = 1; left <= rules.maxNumber; left++) {
    const plusRight = value - left
    if (plusRight >= 1 && !crossesTen(left, '+', plusRight)) {
      candidates.push({ value, expression: { left, operation: '+', right: plusRight } })
    }
    const minusRight = left - value
    if (minusRight >= 1 && !crossesTen(left, '-', minusRight)) {
      candidates.push({ value, expression: { left, operation: '-', right: minusRight } })
    }
  }
  return candidates.length > 0 ? pickRandom(candidates, random) : undefined
}

function createComparisonValues(sign: ComparisonSign, rules: ComparisonQuizRules, random: RandomSource): [number, number] {
  const { minNumber, maxNumber } = rules
  const first = randomInteger(minNumber, maxNumber, random)
  if (sign === '=') return [first, first]
  // Těžší varianta porovnává blízká čísla (14 a 16), kde se nedá rozhodnout „od oka“.
  const maxDifference = rules.withExpressions ? 3 : maxNumber - minNumber
  let second = first
  while (second === first || Math.abs(second - first) > maxDifference) second = randomInteger(minNumber, maxNumber, random)
  const smaller = Math.min(first, second)
  const larger = Math.max(first, second)
  return sign === '<' ? [smaller, larger] : [larger, smaller]
}

export function generateComparisonQuestions(
  rules: ComparisonQuizRules,
  questionCount: number,
  random: RandomSource = Math.random,
): QuizQuestion[] {
  const signs = drawFromDeck(SIGN_DECK, questionCount, () => false, random)
  return signs.map((sign, index) => {
    const [leftValue, rightValue] = createComparisonValues(sign, rules, random)
    let left: ComparisonSide = { value: leftValue }
    let right: ComparisonSide = { value: rightValue }
    // V těžší variantě je příklad v každé druhé otázce, pokaždé na náhodné straně.
    if (rules.withExpressions && index % 2 === 1) {
      if (random() < 0.5) left = createExpression(leftValue, rules, random) ?? left
      else right = createExpression(rightValue, rules, random) ?? right
    }
    return {
      kind: 'comparison',
      left,
      right,
      objectEmoji: rules.showAsObjects ? pickRandom(COUNTING_OBJECTS, random) : undefined,
      optionIds: COMPARISON_SIGNS,
      correctOptionId: sign,
    }
  })
}

const OPTION_COUNT = 4

function pickOptions<T>(target: T, all: readonly T[], preferred: readonly T[], random: RandomSource): T[] {
  const preferredDistractors = shuffle(preferred.filter((item) => item !== target), random).slice(0, 2)
  const otherDistractors = shuffle(
    all.filter((item) => item !== target && !preferredDistractors.includes(item)),
    random,
  )
  const distractors = [...preferredDistractors, ...otherDistractors].slice(0, OPTION_COUNT - 1)
  return shuffle([target, ...distractors], random)
}

export function generatePlantPartQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  return drawFromDeck(PLANT_PARTS, questionCount, (first, second) => first === second, random).map((part) => ({
    kind: 'plant-part',
    optionIds: pickOptions(part, PLANT_PARTS, [], random),
    correctOptionId: part,
  }))
}

/**
 * Plodů je na talíři nejvíc, ale sada by pak byla skoro jen o plodech – ostatní části
 * proto dostanou v sadě víc místa, než odpovídá počtu potravin.
 */
const EATEN_PART_DECK: readonly PlantPart[] = ['fruit', 'fruit', 'fruit', 'fruit', 'root', 'root', 'leaf', 'leaf', 'stem', 'flower']

export function generateEatenPartQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  // Stejná část dvakrát za sebou by u stonku a květu (jediná potravina) znamenala stejnou otázku.
  const parts = drawFromDeck(EATEN_PART_DECK, questionCount, (first, second) => first === second, random)
  const questions: QuizQuestion[] = []
  let previousFoodId: string | undefined
  for (const part of parts) {
    const foods = FOODS.filter((food) => food.eatenPart === part)
    const freshFoods = foods.filter((food) => food.id !== previousFoodId)
    const food = pickRandom(freshFoods.length > 0 ? freshFoods : foods, random)
    previousFoodId = food.id
    questions.push({ kind: 'eaten-part', foodId: food.id, optionIds: pickOptions(part, PLANT_PARTS, [], random), correctOptionId: part })
  }
  return questions
}

export function generateLetterFormQuestions(
  rules: LetterFormsQuizRules,
  questionCount: number,
  random: RandomSource = Math.random,
): QuizQuestion[] {
  if (rules.formPairs.length === 0) throw new Error('Téma nemá žádné dvojice tvarů.')
  const letters = drawFromDeck(CZECH_LETTERS, questionCount, (first, second) => first === second, random)
  return letters.map((letter) => {
    const [firstForm, secondForm] = pickRandom(rules.formPairs, random)
    const [shownForm, askedForm] = random() < 0.5 ? [firstForm, secondForm] : [secondForm, firstForm]
    return {
      kind: 'letter-forms',
      shownForm,
      askedForm,
      optionIds: pickOptions(letter, CZECH_LETTERS, findConfusableLetters(letter), random),
      correctOptionId: letter,
    }
  })
}

export function generateTreePartQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  return drawFromDeck(TREE_PARTS, questionCount, (first, second) => first === second, random).map((part) => ({
    kind: 'tree-part',
    optionIds: pickOptions(part, TREE_PARTS, [], random),
    correctOptionId: part,
  }))
}

const speciesIds = TREE_SPECIES.map((species) => species.id)

function speciesGroup(speciesId: string): TreeGroup {
  return TREE_SPECIES.find((species) => species.id === speciesId)?.group ?? 'broadleaf'
}

function sameGroupSpecies(speciesId: string): string[] {
  const group = speciesGroup(speciesId)
  return speciesIds.filter((id) => id !== speciesId && speciesGroup(id) === group)
}

export function generateTreeGroupQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  return drawFromDeck(speciesIds, questionCount, (first, second) => first === second, random).map((speciesId) => ({
    kind: 'tree-group',
    speciesId,
    optionIds: TREE_GROUPS,
    correctOptionId: speciesGroup(speciesId),
  }))
}

/** Šišky smrku, borovice a jedle jsou si podobné – mezi chytáky je proto aspoň jeden z téže skupiny. */
export function generateTreeFruitQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  return drawFromDeck(speciesIds, questionCount, (first, second) => first === second, random).map((speciesId, index) => ({
    kind: 'tree-fruit',
    direction: index % 2 === 0 ? 'fruit-to-tree' : 'tree-to-fruit',
    speciesId,
    optionIds: pickOptions(speciesId, speciesIds, sameGroupSpecies(speciesId).slice(0, 1), random),
    correctOptionId: speciesId,
  }))
}

export function generateTreeNameQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  return drawFromDeck(speciesIds, questionCount, (first, second) => first === second, random).map((speciesId, index) => ({
    kind: 'tree-name',
    photoKind: index % 2 === 0 ? 'tree' : 'leaf',
    optionIds: pickOptions(speciesId, speciesIds, sameGroupSpecies(speciesId), random),
    correctOptionId: speciesId,
  }))
}

export function generatePedestrianQuestions(questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  return drawFromDeck(PEDESTRIAN_QUESTIONS, questionCount, (first, second) => first.id === second.id, random).map((question) => ({
    kind: 'pedestrian',
    questionId: question.id,
    optionIds: shuffle(question.optionIds, random),
    correctOptionId: question.correctOptionId,
  }))
}

export function generateQuizQuestions(rules: QuizRules, questionCount: number, random: RandomSource = Math.random): QuizQuestion[] {
  switch (rules.kind) {
    case 'comparison':
      return generateComparisonQuestions(rules, questionCount, random)
    case 'plant-parts':
      return generatePlantPartQuestions(questionCount, random)
    case 'eaten-part':
      return generateEatenPartQuestions(questionCount, random)
    case 'letter-forms':
      return generateLetterFormQuestions(rules, questionCount, random)
    case 'latin-grid':
      return Array.from({ length: questionCount }, () => {
        const grid = generateLatinGrid(rules, random)
        return { kind: 'latin-grid', grid, optionIds: grid.options.map(logicSymbolId), correctOptionId: logicSymbolId(grid.correct) }
      })
    case 'sequence':
      return Array.from({ length: questionCount }, () => {
        const sequence = generateSequence(rules, random)
        return {
          kind: 'sequence',
          sequence,
          optionIds: sequence.options.map(logicPictureId),
          correctOptionId: logicPictureId(sequence.correct),
        }
      })
    case 'shadow':
      return generateShadowQuestions(questionCount, random).map((shadow) => ({
        kind: 'shadow',
        shadow,
        optionIds: shadow.options,
        correctOptionId: shadow.emoji,
      }))
    case 'circle-quarter':
      return generateCircleQuarterQuestions(questionCount, random).map((circle) => ({
        kind: 'circle-quarter',
        circle,
        optionIds: circle.options.map(quarterPieceId),
        correctOptionId: quarterPieceId({ designId: circle.designId, quarter: circle.missingQuarter }),
      }))
    case 'train':
      return generateTrainQuestions(rules, questionCount, random).map((train) => ({
        kind: 'train',
        train,
        optionIds: train.options,
        correctOptionId: train.correct,
      }))
    case 'tree-parts':
      return generateTreePartQuestions(questionCount, random)
    case 'tree-groups':
      return generateTreeGroupQuestions(questionCount, random)
    case 'tree-fruit':
      return generateTreeFruitQuestions(questionCount, random)
    case 'tree-names':
      return generateTreeNameQuestions(questionCount, random)
    case 'pedestrian':
      return generatePedestrianQuestions(questionCount, random)
  }
}

export function toChoiceRounds(questions: readonly QuizQuestion[]): ChoiceRound[] {
  return questions.map((question) => ({ targetId: question.correctOptionId, optionIds: question.optionIds }))
}

/**
 * Kde jsou jen dvě nebo tři možnosti (porovnávání, skupiny stromů), by druhý pokus znamenal
 * skoro jistou trefu – proto jediný pokus a hned vysvětlení. Jinde (4 možnosti) jsou dva.
 */
export function getQuizAttempts(rules: QuizRules): number {
  return rules.kind === 'comparison' || rules.kind === 'tree-groups' ? 1 : 2
}

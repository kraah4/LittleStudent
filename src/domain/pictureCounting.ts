import { drawFromDeck, isSameProblem, shuffle, type RandomSource } from './problemGenerator'
import type { AppLanguage, ArithmeticProblem, PictureGeneratorRules, PicturePresentation } from './types'

/**
 * Předměty k počítání. Česky potřebujeme tvar pro 2–4 („tři jahody“) i pro 5 a víc a do otázky
 * „Kolik je tu …?“ (obojí „jahod“) – proto ty dva tvary. Číslo 1 a 2 se s názvem nikdy neříká,
 * takže rod (jeden/jedna, dva/dvě) neřešíme.
 */
export interface CountingObject {
  readonly emoji: string
  readonly cs: { readonly few: string; readonly many: string }
  readonly en: string
}

export const COUNTING_OBJECTS: readonly CountingObject[] = [
  { emoji: '🍎', cs: { few: 'jablka', many: 'jablek' }, en: 'apples' },
  { emoji: '🍐', cs: { few: 'hrušky', many: 'hrušek' }, en: 'pears' },
  { emoji: '🍓', cs: { few: 'jahody', many: 'jahod' }, en: 'strawberries' },
  { emoji: '🍬', cs: { few: 'bonbony', many: 'bonbonů' }, en: 'sweets' },
  { emoji: '⚽', cs: { few: 'míče', many: 'míčů' }, en: 'balls' },
  { emoji: '🌼', cs: { few: 'kytičky', many: 'kytiček' }, en: 'flowers' },
  { emoji: '🐞', cs: { few: 'berušky', many: 'berušek' }, en: 'ladybirds' },
  { emoji: '🧦', cs: { few: 'ponožky', many: 'ponožek' }, en: 'socks' },
  { emoji: '🍦', cs: { few: 'zmrzliny', many: 'zmrzlin' }, en: 'ice creams' },
  { emoji: '🚗', cs: { few: 'auta', many: 'aut' }, en: 'cars' },
  { emoji: '🦆', cs: { few: 'kachny', many: 'kachen' }, en: 'ducks' },
  { emoji: '⭐', cs: { few: 'hvězdy', many: 'hvězd' }, en: 'stars' },
  { emoji: '🍄', cs: { few: 'houby', many: 'hub' }, en: 'mushrooms' },
  { emoji: '🐟', cs: { few: 'rybičky', many: 'rybiček' }, en: 'fish' },
  { emoji: '🎈', cs: { few: 'balónky', many: 'balónků' }, en: 'balloons' },
  { emoji: '🥕', cs: { few: 'mrkve', many: 'mrkví' }, en: 'carrots' },
]

export function requireCountingObject(emoji: string): CountingObject {
  const found = COUNTING_OBJECTS.find((object) => object.emoji === emoji)
  if (!found) throw new Error(`Neznámý předmět k počítání: ${emoji}`)
  return found
}

export function isPicturePresentation(presentation: ArithmeticProblem['presentation']): presentation is PicturePresentation {
  return presentation !== undefined && presentation.kind !== 'house'
}

/** Česky „tři jahody“, ale „šest jahod“ – tvar podle počtu. */
export function countingObjectName(object: CountingObject, count: number, language: AppLanguage): string {
  if (language === 'en') return object.en
  return count >= 2 && count <= 4 ? object.cs.few : object.cs.many
}

/** Do smíchaného obrázku přidáme nanejvýš tolik „rušivých“ předmětů, aby jich celkem nebylo víc než 10. */
const MAX_PICTURE_ITEMS = 10
const MAX_DISTRACTORS = 5

/** Všechny číselné kombinace, které pravidla připouštějí (bez obrázků – ty se přidají až po losování). */
export function listPictureProblems(rules: PictureGeneratorRules): ArithmeticProblem[] {
  const problems: ArithmeticProblem[] = []
  for (let total = rules.minNumber; total <= rules.maxNumber; total++) {
    switch (rules.mode) {
      case 'count':
      case 'tally':
        problems.push({ left: total, operation: '+', right: 0, answer: total })
        break
      case 'count-mixed':
        // Aspoň jeden rušivý předmět, jinak by to bylo obyčejné počítání.
        if (total < MAX_PICTURE_ITEMS) problems.push({ left: total, operation: '+', right: 0, answer: total })
        break
      case 'groups':
        for (let left = 1; left < total; left++) problems.push({ left, operation: '+', right: total - left, answer: total })
        break
      case 'hidden':
        // Pod hrnkem je vždy aspoň jeden předmět a aspoň jeden je vidět.
        for (let visible = 1; visible < total; visible++) {
          problems.push({ left: total, operation: '-', right: visible, answer: total - visible })
        }
        break
    }
  }
  return problems
}

function withPictures(problem: ArithmeticProblem, rules: PictureGeneratorRules, object: CountingObject, random: RandomSource): ArithmeticProblem {
  switch (rules.mode) {
    case 'count':
      return { ...problem, presentation: { kind: 'count', objectId: object.emoji, items: Array(problem.answer).fill(object.emoji) } }
    case 'count-mixed': {
      const others = COUNTING_OBJECTS.filter((other) => other.emoji !== object.emoji)
      const other = others[Math.floor(random() * others.length)] ?? others[0]!
      const maxDistractors = Math.min(MAX_DISTRACTORS, MAX_PICTURE_ITEMS - problem.answer)
      const distractorCount = 1 + Math.floor(random() * maxDistractors)
      const items = shuffle([...Array(problem.answer).fill(object.emoji), ...Array(distractorCount).fill(other.emoji)], random)
      return { ...problem, presentation: { kind: 'count', objectId: object.emoji, items } }
    }
    case 'groups':
      return { ...problem, presentation: { kind: 'groups', objectId: object.emoji } }
    case 'hidden':
      return { ...problem, presentation: { kind: 'hidden', objectId: object.emoji } }
    case 'tally':
      return { ...problem, presentation: { kind: 'tally' } }
  }
}

export function generatePictureProblems(rules: PictureGeneratorRules, problemCount: number, random: RandomSource = Math.random): ArithmeticProblem[] {
  const problems = listPictureProblems(rules)
  if (problems.length === 0) throw new Error('Pravidla tématu nepřipouštějí žádnou obrázkovou úlohu.')
  // Stejný výsledek dvakrát za sebou by působil jako opakovaná úloha, i když se liší obrázky.
  const drawn = drawFromDeck(problems, problemCount, (first, second) => isSameProblem(first, second) || first.answer === second.answer, random)
  const objects = drawFromDeck(COUNTING_OBJECTS, problemCount, (first, second) => first.emoji === second.emoji, random)
  return drawn.map((problem, index) => withPictures(problem, rules, objects[index] ?? COUNTING_OBJECTS[0]!, random))
}

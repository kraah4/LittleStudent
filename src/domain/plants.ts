import type { LocalizedText, Picture, PlantPart } from './types'

export const PLANT_PARTS: readonly PlantPart[] = ['root', 'stem', 'leaf', 'flower', 'fruit']

export const PLANT_PART_NAMES: Readonly<Record<PlantPart, LocalizedText>> = {
  root: { cs: 'kořen', en: 'root' },
  stem: { cs: 'stonek', en: 'stem' },
  leaf: { cs: 'list', en: 'leaf' },
  flower: { cs: 'květ', en: 'flower' },
  fruit: { cs: 'plod', en: 'fruit' },
}

export interface Food {
  readonly id: string
  readonly name: LocalizedText
  readonly picture: Picture
  readonly eatenPart: PlantPart
}

const emoji = (value: string): Picture => ({ kind: 'emoji', emoji: value })

/**
 * Ovoce a zelenina pro prvouku. Záměrně chybí případy, kde by se aplikace mohla rozejít
 * s učebnicí: brambora (hlíza), cibule a česnek (cibule), hrášek a kukuřice (jíme semena).
 */
export const FOODS: readonly Food[] = [
  { id: 'carrot', name: { cs: 'mrkev', en: 'carrot' }, picture: emoji('🥕'), eatenPart: 'root' },
  { id: 'radish', name: { cs: 'ředkvička', en: 'radish' }, picture: { kind: 'illustration', illustrationId: 'radish' }, eatenPart: 'root' },
  { id: 'kohlrabi', name: { cs: 'kedluben', en: 'kohlrabi' }, picture: { kind: 'illustration', illustrationId: 'kohlrabi' }, eatenPart: 'stem' },
  { id: 'lettuce', name: { cs: 'salát', en: 'lettuce' }, picture: emoji('🥬'), eatenPart: 'leaf' },
  { id: 'herbs', name: { cs: 'bylinky', en: 'herbs' }, picture: emoji('🌿'), eatenPart: 'leaf' },
  { id: 'broccoli', name: { cs: 'brokolice', en: 'broccoli' }, picture: emoji('🥦'), eatenPart: 'flower' },
  { id: 'tomato', name: { cs: 'rajče', en: 'tomato' }, picture: emoji('🍅'), eatenPart: 'fruit' },
  { id: 'cucumber', name: { cs: 'okurka', en: 'cucumber' }, picture: emoji('🥒'), eatenPart: 'fruit' },
  { id: 'pepper', name: { cs: 'paprika', en: 'pepper' }, picture: emoji('🫑'), eatenPart: 'fruit' },
  { id: 'apple', name: { cs: 'jablko', en: 'apple' }, picture: emoji('🍎'), eatenPart: 'fruit' },
  { id: 'pear', name: { cs: 'hruška', en: 'pear' }, picture: emoji('🍐'), eatenPart: 'fruit' },
  { id: 'strawberry', name: { cs: 'jahoda', en: 'strawberry' }, picture: emoji('🍓'), eatenPart: 'fruit' },
  { id: 'plum', name: { cs: 'švestka', en: 'plum' }, picture: { kind: 'illustration', illustrationId: 'plum' }, eatenPart: 'fruit' },
  { id: 'pumpkin', name: { cs: 'dýně', en: 'pumpkin' }, picture: emoji('🎃'), eatenPart: 'fruit' },
  { id: 'aubergine', name: { cs: 'lilek', en: 'aubergine' }, picture: emoji('🍆'), eatenPart: 'fruit' },
  { id: 'cherries', name: { cs: 'třešně', en: 'cherries' }, picture: emoji('🍒'), eatenPart: 'fruit' },
  { id: 'banana', name: { cs: 'banán', en: 'banana' }, picture: emoji('🍌'), eatenPart: 'fruit' },
  { id: 'grapes', name: { cs: 'hrozny', en: 'grapes' }, picture: emoji('🍇'), eatenPart: 'fruit' },
]

export function requireFood(foodId: string): Food {
  const food = FOODS.find((candidate) => candidate.id === foodId)
  if (!food) throw new Error(`Neznámé ovoce nebo zelenina: ${foodId}`)
  return food
}

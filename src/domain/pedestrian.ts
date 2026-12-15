import type { LocalizedText, SafetyPictureId } from './types'

/**
 * Otázky k tématu „Jsem chodec“. Na rozdíl od ostatních témat se negenerují – každá
 * situace má jednu jasnou správnou odpověď a chytáky, které děti opravdu dělají
 * (zelená pro auta, přecházení mezi auty, koukání do mobilu).
 */
export interface PedestrianQuestion {
  readonly id: string
  readonly prompt: LocalizedText
  readonly optionIds: readonly SafetyPictureId[]
  readonly correctOptionId: SafetyPictureId
  /** Krátké „proč“ po vyčerpání pokusů – u bezpečnosti nestačí jen ukázat správný obrázek. */
  readonly reason: LocalizedText
}

export const PEDESTRIAN_QUESTIONS: readonly PedestrianQuestion[] = [
  {
    id: 'light-go',
    prompt: { cs: 'Na které světlo smíš přejít?', en: 'Which light means you may cross?' },
    optionIds: ['light-pedestrian-green', 'light-pedestrian-red', 'light-car-green', 'light-car-red'],
    correctOptionId: 'light-pedestrian-green',
    reason: {
      cs: 'Chodec se řídí semaforem se panáčkem. Zelený panáček znamená jdi.',
      en: 'Pedestrians follow the light with the little figure. The green figure means go.',
    },
  },
  {
    id: 'light-stop',
    prompt: { cs: 'Které světlo ti říká: stůj?', en: 'Which light tells you to stop?' },
    // Bez červené pro auta: i ta říká „stůj“, jen ne chodci – dítě by mělo pravdu a dostalo by chybu.
    optionIds: ['light-pedestrian-red', 'light-pedestrian-green', 'light-car-green'],
    correctOptionId: 'light-pedestrian-red',
    reason: {
      cs: 'Červený panáček znamená stůj a počkej.',
      en: 'The red figure means stop and wait.',
    },
  },
  {
    id: 'where-cross',
    prompt: { cs: 'Kde přejdeš silnici nejbezpečněji?', en: 'Where is it safest to cross the road?' },
    optionIds: ['scene-crossing', 'scene-between-cars', 'scene-bend'],
    correctOptionId: 'scene-crossing',
    reason: {
      cs: 'Nejbezpečnější je přechod. Mezi auty ani v zatáčce tě řidič nevidí.',
      en: 'A zebra crossing is safest. Between cars or at a bend, drivers cannot see you.',
    },
  },
  {
    id: 'where-walk',
    prompt: { cs: 'Kudy má chodec chodit?', en: 'Where should a pedestrian walk?' },
    optionIds: ['scene-sidewalk', 'scene-road-edge', 'scene-between-cars'],
    correctOptionId: 'scene-sidewalk',
    reason: {
      cs: 'Chodec chodí po chodníku. Silnice patří autům.',
      en: 'Pedestrians walk on the pavement. The road is for cars.',
    },
  },
  {
    id: 'look',
    prompt: { cs: 'Jak se rozhlédneš, než přejdeš?', en: 'How do you look before you cross?' },
    optionIds: ['look-left-right-left', 'look-right-only', 'look-straight', 'look-phone'],
    correctOptionId: 'look-left-right-left',
    reason: {
      cs: 'Podívej se vlevo, vpravo a ještě jednou vlevo. Auta zleva jedou nejblíž k tobě.',
      en: 'In the Czech Republic, look left, right and left again. Cars from the left are closest to you.',
    },
  },
  {
    id: 'sign-crossing',
    prompt: { cs: 'Která značka ukazuje přechod pro chodce?', en: 'Which sign shows a pedestrian crossing?' },
    optionIds: ['sign-crossing', 'sign-children', 'sign-no-pedestrians', 'sign-footpath'],
    correctOptionId: 'sign-crossing',
    reason: {
      cs: 'Modrá značka s chodcem na zebře označuje přechod.',
      en: 'The blue sign with a person on stripes marks a crossing.',
    },
  },
  {
    id: 'sign-forbidden',
    prompt: { cs: 'Kde chodec nesmí jít?', en: 'Which sign says pedestrians must not go there?' },
    optionIds: ['sign-no-pedestrians', 'sign-footpath', 'sign-crossing', 'sign-children'],
    correctOptionId: 'sign-no-pedestrians',
    reason: {
      cs: 'Kulatá značka s červeným okrajem znamená zákaz. Tady chodci nesmí.',
      en: 'A round sign with a red border means no entry. Pedestrians must not go here.',
    },
  },
  {
    id: 'sign-children',
    prompt: { cs: 'Která značka říká řidičům: pozor, děti?', en: 'Which sign warns drivers about children?' },
    optionIds: ['sign-children', 'sign-crossing', 'sign-no-pedestrians', 'sign-footpath'],
    correctOptionId: 'sign-children',
    reason: {
      cs: 'Trojúhelník s dětmi stojí u škol, aby řidiči jeli opatrně.',
      en: 'The triangle with children stands near schools so drivers slow down.',
    },
  },
  {
    id: 'sign-footpath',
    prompt: { cs: 'Která značka je stezka pro chodce?', en: 'Which sign marks a footpath?' },
    optionIds: ['sign-footpath', 'sign-no-pedestrians', 'sign-children', 'sign-crossing'],
    correctOptionId: 'sign-footpath',
    reason: {
      cs: 'Modré kolečko s chodcem znamená cestu jen pro chodce.',
      en: 'A blue circle with a person means a path just for pedestrians.',
    },
  },
  {
    id: 'night',
    prompt: { cs: 'Koho řidič ve tmě uvidí?', en: 'Who can a driver see in the dark?' },
    optionIds: ['reflective-band', 'night-dark-clothes'],
    correctOptionId: 'reflective-band',
    reason: {
      cs: 'Reflexní pásek svítí ve světle aut. V tmavém oblečení tě řidič nevidí.',
      en: 'A reflective band shines in car lights. In dark clothes drivers cannot see you.',
    },
  },
]

export function requirePedestrianQuestion(id: string): PedestrianQuestion {
  const question = PEDESTRIAN_QUESTIONS.find((candidate) => candidate.id === id)
  if (!question) throw new Error(`Neznámá otázka o chodci: ${id}`)
  return question
}

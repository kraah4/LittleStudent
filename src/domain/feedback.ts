import type { AppLanguage, ArithmeticProblem, StarRating } from './types'
import { describeNumber, describeProblem } from './numberWords'

export interface FeedbackMessage {
  /** Text na obrazovce (může obsahovat emoji). */
  readonly text: string
  /** Text pro předčítání (bez emoji, čísla slovy). */
  readonly spoken: string
}

const PRAISE_MESSAGES: Readonly<Record<AppLanguage, readonly FeedbackMessage[]>> = {
  cs: [
    { text: 'Výborně! 🎉', spoken: 'Výborně!' },
    { text: 'Super! ⭐', spoken: 'Super!' },
    { text: 'Paráda! 🙌', spoken: 'Paráda!' },
    { text: 'Správně! 👏', spoken: 'Správně!' },
    { text: 'Jen tak dál! 🚀', spoken: 'Jen tak dál!' },
    { text: 'Šikula! 💪', spoken: 'Šikula!' },
  ],
  en: [
    { text: 'Well done! 🎉', spoken: 'Well done!' },
    { text: 'Brilliant! ⭐', spoken: 'Brilliant!' },
    { text: 'Great job! 🙌', spoken: 'Great job!' },
    { text: 'Correct! 👏', spoken: 'Correct!' },
    { text: 'Keep it up! 🚀', spoken: 'Keep it up!' },
    { text: 'Super star! 💪', spoken: 'Super star!' },
  ],
}

export function pickPraiseMessage(random: () => number = Math.random, language: AppLanguage = 'cs'): FeedbackMessage {
  const messages = PRAISE_MESSAGES[language]
  return messages[Math.floor(random() * messages.length)] ?? messages[0]!
}

/**
 * „Skoro“ říkáme jen tehdy, když dítě opravdu bylo blízko (o 1 vedle).
 * Jinak by se pochvala vyprázdnila a dítě by se naučilo, že na velikosti chyby nezáleží.
 */
export function describeWrongAnswer(
  givenAnswer: number,
  correctAnswer: number,
  isLastAttempt = false,
  language: AppLanguage = 'cs',
): FeedbackMessage {
  const isClose = Math.abs(givenAnswer - correctAnswer) === 1
  if (language === 'en') {
    const nextStep = isLastAttempt ? 'One last try' : 'Try again'
    const opening = isClose ? 'So close!' : 'Not quite.'
    return { text: `${opening} ${nextStep} ${isClose ? '💪' : '🙂'}`, spoken: `${opening} ${nextStep}.` }
  }
  // Upozornění na poslední pokus: dítě se víc soustředí, místo aby jen zkoušelo čísla za sebou.
  const nextStep = isLastAttempt ? 'Ještě poslední pokus' : 'Zkus to ještě jednou'
  if (isClose) return { text: `Skoro! ${nextStep} 💪`, spoken: `Skoro! ${nextStep}.` }
  return { text: `To nevyšlo. ${nextStep} 🙂`, spoken: `To nevyšlo. ${nextStep}.` }
}

/** Obecná hláška po špatné volbě obrázku (angličtina) – tam „skoro“ nedává smysl. */
export function describeWrongChoice(isLastAttempt: boolean, language: AppLanguage): FeedbackMessage {
  if (language === 'en') {
    return isLastAttempt
      ? { text: 'Not that one. One last try 🙂', spoken: 'Not that one. One last try.' }
      : { text: 'Not that one. Try again 🙂', spoken: 'Not that one. Try again.' }
  }
  return isLastAttempt
    ? { text: 'Tohle ne. Ještě poslední pokus 🙂', spoken: 'Tohle ne. Ještě poslední pokus.' }
    : { text: 'Tohle ne. Zkus to znovu 🙂', spoken: 'Tohle ne. Zkus to znovu.' }
}

export function describeRevealedAnswer(problem: ArithmeticProblem, language: AppLanguage = 'cs'): FeedbackMessage {
  // U počítání obrázků a čárek by „čtyři plus nula“ dítě mátlo – stačí správný počet.
  const presentationKind = problem.presentation?.kind
  if (presentationKind === 'count' || presentationKind === 'tally' || presentationKind === 'hidden') {
    const answer = describeNumber(problem.answer, language)
    return language === 'en'
      ? { text: `The answer is ${problem.answer}. Never mind, you'll get it next time! 🍀`, spoken: `The answer is ${answer}. Never mind, you'll get it next time!` }
      : { text: `Správně je ${problem.answer}. Nevadí, příště to dáš! 🍀`, spoken: `Správně je ${answer}. Nevadí, příště to dáš!` }
  }
  if (language === 'en') {
    return {
      text: `The answer is ${problem.answer}. Never mind, you'll get it next time! 🍀`,
      spoken: `${describeProblem(problem, 'en')} is ${describeNumber(problem.answer, 'en')}. Never mind, you'll get it next time!`,
    }
  }
  return {
    text: `Správně je ${problem.answer}. Nevadí, příště to dáš! 🍀`,
    spoken: `${describeProblem(problem, 'cs')} je ${describeNumber(problem.answer, 'cs')}. Nevadí, příště to dáš!`,
  }
}

export function describeRevealedWord(englishWord: string, language: AppLanguage): FeedbackMessage {
  return language === 'en'
    ? { text: `This is „${englishWord}“. Never mind! 🍀`, spoken: 'Never mind, you will get it next time!' }
    : { text: `Tohle je „${englishWord}“. Nevadí! 🍀`, spoken: 'Nevadí, příště to dáš!' }
}

// „Pět v řadě“ hned za výsledkem děti braly jako výsledek „pět“. „Paráda!“ hlášku oddělí od příkladu
// a „pětkrát“ se s číslem výsledku neplete.
export function describeStreak(streakLength: number, language: AppLanguage = 'cs'): FeedbackMessage | undefined {
  if (streakLength <= 0 || streakLength % 5 !== 0) return undefined
  return language === 'en'
    ? { text: `Brilliant! ${streakLength} in a row! 🔥`, spoken: `Brilliant! ${describeNumber(streakLength, 'en')} in a row!` }
    : { text: `Paráda! ${streakLength}× za sebou! 🔥`, spoken: `Paráda! ${describeNumber(streakLength, 'cs')}krát za sebou správně!` }
}

export function describeFinalRating(stars: StarRating, language: AppLanguage = 'cs'): FeedbackMessage {
  const messages: Record<AppLanguage, Record<StarRating, FeedbackMessage>> = {
    cs: {
      3: { text: 'Úžasné! Jsi hvězda! 🏆', spoken: 'Úžasné! Jsi hvězda!' },
      2: { text: 'Moc pěkné! 🌟', spoken: 'Moc pěkné!' },
      1: { text: 'Dobrá práce, zlepšuješ se! 👍', spoken: 'Dobrá práce, zlepšuješ se!' },
      0: { text: 'Zkusíme to znovu? Příště to bude lepší! 🍀', spoken: 'Zkusíme to znovu? Příště to bude lepší!' },
    },
    en: {
      3: { text: "Amazing! You're a star! 🏆", spoken: "Amazing! You're a star!" },
      2: { text: 'Really good! 🌟', spoken: 'Really good!' },
      1: { text: "Good work, you're getting better! 👍", spoken: "Good work, you're getting better!" },
      0: { text: "Shall we try again? It'll be better next time! 🍀", spoken: "Shall we try again? It'll be better next time!" },
    },
  }
  return messages[language][stars]
}

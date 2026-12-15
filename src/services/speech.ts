import type { AppLanguage } from '../domain/types'

/**
 * Předčítání přes vestavěnou syntézu řeči (Web Speech API): zdarma a offline.
 * Angličtina vždy britsky (en-GB), protože tak ji děti slyší ve škole.
 * Když zařízení český hlas nemá (typicky některé Linuxy), mlčíme: cizí hlas by
 * česká slova komolil a dítě by to mátlo víc než ticho.
 */
type SpeechLanguage = AppLanguage

const PREFERRED_LOCALE: Readonly<Record<SpeechLanguage, string>> = { cs: 'cs-CZ', en: 'en-GB' }

let voiceLookupStarted = false
let voices: SpeechSynthesisVoice[] = []

function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

function normalizeLocale(locale: string): string {
  return locale.toLowerCase().replace('_', '-')
}

function refreshVoices(): void {
  voices = window.speechSynthesis.getVoices()
}

/** Hlasy se v některých prohlížečích načítají asynchronně, proto je hledáme i po události voiceschanged. */
export function prepareSpeech(): void {
  if (!isSpeechSupported() || voiceLookupStarted) return
  voiceLookupStarted = true
  refreshVoices()
  window.speechSynthesis.addEventListener('voiceschanged', refreshVoices)
}

function pickBest(candidates: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  // Lokální hlas funguje offline a nemá zpoždění sítě, proto má přednost.
  return candidates.find((voice) => voice.localService) ?? candidates[0]
}

function findVoice(language: SpeechLanguage): SpeechSynthesisVoice | undefined {
  if (language === 'cs') return pickBest(voices.filter((voice) => normalizeLocale(voice.lang).startsWith('cs')))
  const british = voices.filter((voice) => normalizeLocale(voice.lang) === 'en-gb')
  return pickBest(british) ?? pickBest(voices.filter((voice) => normalizeLocale(voice.lang).startsWith('en')))
}

/** Pro upozornění v nastavení: je k dispozici hlas přesně požadovaného jazyka (u angličtiny britský)? */
export function isPreferredVoiceAvailable(language: SpeechLanguage): boolean {
  if (!isSpeechSupported()) return false
  prepareSpeech()
  const preferred = normalizeLocale(PREFERRED_LOCALE[language])
  return voices.some((voice) =>
    language === 'cs' ? normalizeLocale(voice.lang).startsWith('cs') : normalizeLocale(voice.lang) === preferred,
  )
}

export function speak(text: string, language: SpeechLanguage): void {
  if (!isSpeechSupported()) return
  prepareSpeech()
  const voice = findVoice(language)
  // Bez českého hlasu raději mlčíme (viz výše). U angličtiny necháme vybrat systém podle
  // en-GB – Android často seznam hlasů nevrací, ale britsky přesto mluví.
  if (!voice && (language === 'cs' || voices.length > 0)) return
  // Nová věta přeruší starou: dítě rychle ťuká a fronta vět by se jinak opožďovala.
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  if (voice) utterance.voice = voice
  utterance.lang = PREFERRED_LOCALE[language]
  utterance.rate = language === 'en' ? 0.85 : 0.9
  utterance.pitch = 1.1
  window.speechSynthesis.speak(utterance)
}

export function stopSpeaking(): void {
  if (isSpeechSupported()) window.speechSynthesis.cancel()
}

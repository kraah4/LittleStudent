import { useMemo } from 'react'
import type { AppLanguage } from '../domain/types'
import { burstSmallConfetti, burstStreakConfetti, celebrateFinish } from '../services/celebrations'
import {
  playCorrectSound,
  playFinishFanfare,
  playKeyTapSound,
  playStreakSound,
  playTryAgainSound,
  unlockAudio,
} from '../services/sounds'
import { speak, stopSpeaking } from '../services/speech'
import type { ProfileSettings } from '../storage/profileStore'

export interface FeedbackEffects {
  readonly unlock: () => void
  readonly keyTap: () => void
  readonly correct: () => void
  readonly tryAgain: () => void
  readonly streak: () => void
  readonly finish: (stars: number) => void
  /** Hláška v jazyce aplikace. */
  readonly speak: (text: string) => void
  /** Anglické slovíčko – vždy britsky, nezávisle na jazyku aplikace. */
  readonly speakEnglishWord: (word: string) => void
  readonly stopSpeaking: () => void
}

/**
 * Jediné místo, které ví o vypínačích v nastavení. Obrazovky jen hlásí „co se stalo“
 * a nemusí řešit, jestli má zrovna hrát zvuk, mluvit hlas nebo létat konfety.
 */
export function useFeedbackEffects(settings: ProfileSettings, language: AppLanguage): FeedbackEffects {
  const { animationsEnabled, soundsEnabled, voiceEnabled } = settings
  return useMemo(
    () => ({
      unlock: () => {
        if (soundsEnabled) unlockAudio()
      },
      keyTap: () => {
        if (soundsEnabled) playKeyTapSound()
      },
      correct: () => {
        if (soundsEnabled) playCorrectSound()
        if (animationsEnabled) burstSmallConfetti()
      },
      tryAgain: () => {
        if (soundsEnabled) playTryAgainSound()
      },
      streak: () => {
        if (soundsEnabled) playStreakSound()
        if (animationsEnabled) burstStreakConfetti()
      },
      finish: (stars: number) => {
        if (soundsEnabled) playFinishFanfare(stars)
        if (animationsEnabled) celebrateFinish(stars)
      },
      speak: (text: string) => {
        if (voiceEnabled) speak(text, language)
      },
      speakEnglishWord: (word: string) => {
        if (voiceEnabled) speak(word, 'en')
      },
      stopSpeaking,
    }),
    [animationsEnabled, soundsEnabled, voiceEnabled, language],
  )
}

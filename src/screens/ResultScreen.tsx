import { useEffect, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { ScreenLayout } from '../components/ScreenLayout'
import { StarRow } from '../components/StarRow'
import type { FeedbackEffects } from '../app/useFeedbackEffects'
import type { BadgeDefinition } from '../domain/badges'
import { describeFinalRating } from '../domain/feedback'
import { describeNumber } from '../domain/numberWords'
import type { StarRating } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

/** Společný výsledek všech aktivit (matematika, Poslouchej a ukaž, pexeso). */
export interface ResultScore {
  readonly stars: StarRating
  readonly totalCount: number
  readonly firstTryCorrectCount: number
  /** Vlastní text skóre místo „Napoprvé správně X z Y“ (pexeso počítá tahy). */
  readonly customScoreText?: string
}

interface ResultScreenProps {
  readonly score: ResultScore
  readonly isPractice: boolean
  readonly feedback: FeedbackEffects
  readonly newBadges: readonly BadgeDefinition[]
  /** Chyby k zobrazení (příklady nebo slovíčka), už naformátované. */
  readonly mistakes: readonly ReactNode[]
  readonly onPracticeMistakes?: () => void
  readonly onPlayAgain: () => void
  readonly onDone: () => void
}

export function ResultScreen({
  score,
  isPractice,
  feedback,
  newBadges,
  mistakes,
  onPracticeMistakes,
  onPlayAgain,
  onDone,
}: ResultScreenProps) {
  const { language, messages } = useI18n()
  const rating = describeFinalRating(score.stars, language)

  useEffect(() => {
    feedback.finish(score.stars)
    const scoreSentence =
      score.customScoreText ??
      messages.result.spokenFirstTry(describeNumber(score.firstTryCorrectCount, language), describeNumber(score.totalCount, language))
    const badgeAnnouncement = newBadges.length > 0 ? ` ${messages.result.spokenNewBadge}` : ''
    feedback.speak(`${rating.spoken} ${scoreSentence}${badgeAnnouncement}`)
    // Oslava jen jednou při zobrazení výsledku.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <ScreenLayout>
      <div className="flex flex-1 flex-col items-center justify-center gap-5 py-4 text-center">
        <motion.p
          className="text-7xl"
          aria-hidden="true"
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 10 }}
        >
          {score.stars === 3 ? '🏆' : score.stars > 0 ? '🦊' : '🍀'}
        </motion.p>
        {isPractice && <p className="text-lg font-bold text-ink/60">{messages.result.practiceTitle}</p>}
        <StarRow stars={score.stars} size="large" animated />
        <h1 className="text-3xl font-extrabold sm:text-4xl">{rating.text}</h1>
        <p className="text-xl font-bold text-ink/70">
          {score.customScoreText ?? (
            <>
              {messages.result.firstTryPrefix} <span className="text-violet-brand">{score.firstTryCorrectCount}</span>{' '}
              {messages.result.of} {score.totalCount}
            </>
          )}
        </p>

        {newBadges.length > 0 && (
          <motion.section
            className="card-shadow w-full max-w-md rounded-3xl bg-gradient-to-br from-[#FFF5CC] to-[#FFE3F1] px-4 py-4"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.6, type: 'spring', stiffness: 220, damping: 12 }}
            aria-label={messages.result.newBadgesLabel}
          >
            <p className="text-lg font-extrabold">{newBadges.length === 1 ? messages.result.newBadge : messages.result.newBadges}</p>
            <ul className="mt-2 flex flex-wrap justify-center gap-4">
              {newBadges.map((badge, index) => (
                <motion.li
                  key={badge.id}
                  className="flex flex-col items-center"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 1.9 + index * 0.25, type: 'spring', stiffness: 260, damping: 14 }}
                >
                  <span className="text-5xl" aria-hidden="true">{badge.emoji}</span>
                  <span className="text-sm font-extrabold">{badge.title[language]}</span>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        )}

        {mistakes.length > 0 && (
          <div className="w-full max-w-md">
            <p className="mb-2 text-base font-bold text-ink/60">{messages.result.letsPractise}</p>
            <ul className="flex flex-wrap justify-center gap-2">
              {mistakes.map((mistake, index) => (
                <li key={index} className="card-shadow rounded-2xl bg-white px-3 py-1.5 text-xl font-extrabold tabular-nums">
                  {mistake}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-2 flex w-full max-w-sm flex-col gap-3">
          {onPracticeMistakes && mistakes.length > 0 && (
            <button
              type="button"
              onClick={onPracticeMistakes}
              className="key-shadow rounded-2xl bg-coral px-6 py-4 text-xl font-extrabold text-white"
            >
              {messages.result.practiseMistakes(mistakes.length)}
            </button>
          )}
          <button
            type="button"
            onClick={onPlayAgain}
            className="key-shadow rounded-2xl bg-violet-brand px-6 py-4 text-xl font-extrabold text-white"
          >
            {messages.result.newSet}
          </button>
          <button type="button" onClick={onDone} className="key-shadow rounded-2xl bg-white px-6 py-4 text-xl font-extrabold">
            {messages.result.done}
          </button>
        </div>
      </div>
    </ScreenLayout>
  )
}

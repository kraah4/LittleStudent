import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { FeedbackEffects } from '../app/useFeedbackEffects'
import { IconButton } from '../components/IconButton'
import { Mascot } from '../components/Mascot'
import { PictureView } from '../components/PictureView'
import { ProgressDots } from '../components/ProgressDots'
import { ScreenLayout } from '../components/ScreenLayout'
import {
  MAX_CHOICE_ATTEMPTS,
  choiceReducer,
  createChoiceState,
  getCurrentRound,
  summarizeChoiceGame,
  type ChoiceRound,
  type ChoiceSummary,
} from '../domain/choiceSession'
import { describeRevealedWord, describeStreak, describeWrongChoice, pickPraiseMessage, type FeedbackMessage } from '../domain/feedback'
import type { VocabularyTopic } from '../domain/types'
import { requireWord } from '../domain/vocabularyLookup'
import { useI18n } from '../i18n/I18nContext'

interface ListenAndTapScreenProps {
  readonly topic: VocabularyTopic
  readonly rounds: readonly ChoiceRound[]
  readonly feedback: FeedbackEffects
  /** Bez předčítání chybí tlačítko poslechu a hraje se jen podle napsaného slova. */
  readonly voiceEnabled: boolean
  readonly onExit: () => void
  readonly onFinished: (summary: ChoiceSummary) => void
}

const AUTO_ADVANCE_DELAY_MS = 1400
const AUTO_ADVANCE_AFTER_STREAK_DELAY_MS = 2000

export function ListenAndTapScreen({ topic, rounds, feedback, voiceEnabled, onExit, onFinished }: ListenAndTapScreenProps) {
  const [state, dispatch] = useReducer(choiceReducer, rounds, createChoiceState)
  const [message, setMessage] = useState<FeedbackMessage | undefined>()
  const { language, messages } = useI18n()
  const finishedReportedRef = useRef(false)
  const round = getCurrentRound(state)
  const targetWord = requireWord(topic, round.targetId)
  const isWaiting = state.phase === 'answering' || state.phase === 'retrying'

  const speakTarget = useCallback(() => feedback.speakEnglishWord(targetWord.english), [feedback, targetWord.english])

  useEffect(() => {
    switch (state.phase) {
      case 'answering':
        setMessage(undefined)
        speakTarget()
        return
      case 'retrying': {
        const isLastAttempt = MAX_CHOICE_ATTEMPTS - state.wrongOptionIds.length === 1
        setMessage(describeWrongChoice(isLastAttempt, language))
        feedback.tryAgain()
        // Po chybě zazní slovo znovu – dítě má druhou šanci ho opravdu slyšet.
        speakTarget()
        return
      }
      case 'correct': {
        const streakMessage = describeStreak(state.firstTryStreak, language)
        setMessage(streakMessage ?? pickPraiseMessage(Math.random, language))
        if (streakMessage) feedback.streak()
        else feedback.correct()
        speakTarget()
        const delay = streakMessage ? AUTO_ADVANCE_AFTER_STREAK_DELAY_MS : AUTO_ADVANCE_DELAY_MS
        const timer = window.setTimeout(() => dispatch({ type: 'continueToNextRound' }), delay)
        return () => window.clearTimeout(timer)
      }
      case 'revealed':
        setMessage(describeRevealedWord(targetWord.english, language))
        speakTarget()
        return
      case 'finished':
        if (!finishedReportedRef.current) {
          finishedReportedRef.current = true
          onFinished(summarizeChoiceGame(state))
        }
        return
    }
    // Záměrně jen při změně fáze, kola nebo pokusu.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.currentIndex, state.wrongOptionIds.length])

  useEffect(() => () => feedback.stopSpeaking(), [feedback])

  const chooseOption = (optionId: string) => {
    feedback.unlock()
    dispatch({ type: 'chooseOption', optionId })
  }

  return (
    <ScreenLayout
      fillViewport
      header={
        <>
          <IconButton label={messages.exercise.exit} icon="✕" onClick={onExit} />
          <ProgressDots totalCount={state.rounds.length} currentIndex={state.currentIndex} outcomes={state.outcomes} />
          <span className="w-12 shrink-0 text-right text-lg font-extrabold text-ink/60 tabular-nums">
            {Math.min(state.currentIndex + 1, state.rounds.length)}/{state.rounds.length}
          </span>
        </>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-3 overflow-y-auto landscape-short:flex-row landscape-short:gap-6">
        <section className="flex flex-col items-center gap-2 landscape-short:w-56" aria-live="polite">
          {voiceEnabled && (
            <motion.button
              type="button"
              onClick={() => {
                feedback.unlock()
                speakTarget()
              }}
              className="key-shadow grid size-20 place-items-center rounded-full bg-sky-brand text-4xl text-white sm:size-24 sm:text-5xl"
              aria-label={messages.activities.listenAgain}
              title={messages.activities.listenAgain}
              animate={isWaiting ? { scale: [1, 1.06, 1] } : { scale: 1 }}
              transition={isWaiting ? { repeat: Infinity, duration: 1.6 } : { duration: 0.2 }}
            >
              <span aria-hidden="true">🔊</span>
            </motion.button>
          )}
          {/* Slovo slyší i vidí – zapojí se sluch i zrak a dítě si spojuje výslovnost s psanou podobou. */}
          <p className="text-center">
            {!voiceEnabled && <span className="block text-base font-bold text-ink/60">{messages.activities.noVoiceHint}</span>}
            <motion.span
              key={state.currentIndex}
              className="inline-block rounded-2xl bg-white/80 px-4 py-1 text-[clamp(2rem,9vw,3rem)] leading-tight font-extrabold text-sky-brand"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {targetWord.english}
            </motion.span>
          </p>
          <Mascot
            message={message?.text}
            messageKey={`${state.currentIndex}-${state.phase}-${state.wrongOptionIds.length}`}
            mood={state.phase === 'correct' ? 'happy' : state.phase === 'answering' ? 'neutral' : 'encouraging'}
          />
        </section>

        {/* Možnosti a „Pokračovat“ v jednom sloupci – na šířku by tlačítko jinak tvořilo třetí sloupec. */}
        <section className="flex w-full max-w-md flex-col items-center gap-3 landscape-short:max-w-lg landscape-short:gap-2">
          <AnimatePresence mode="wait">
            <motion.ul
              key={state.currentIndex}
              className="grid w-full max-w-md grid-cols-2 gap-3 landscape-short:max-w-lg landscape-short:grid-cols-4"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
              aria-label={messages.activities.whichPicture}
            >
              {round.optionIds.map((optionId, optionIndex) => {
                const word = requireWord(topic, optionId)
                const isWrong = state.wrongOptionIds.includes(optionId)
                const isTarget = optionId === round.targetId
                const showsAnswer = isTarget && (state.phase === 'correct' || state.phase === 'revealed')
                return (
                  <li key={optionId}>
                    <motion.button
                      type="button"
                      disabled={!isWaiting || isWrong}
                      onClick={() => chooseOption(optionId)}
                      aria-label={showsAnswer ? word.english : messages.activities.card(optionIndex + 1)}
                      animate={isWrong ? { x: [0, -10, 10, -6, 6, 0] } : showsAnswer ? { scale: [1, 1.08, 1] } : {}}
                      transition={{ duration: 0.45 }}
                      className={`relative flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-3xl p-2 transition-colors landscape-short:aspect-[4/5] ${
                        // Stín karty je box-shadow stejně jako ring – zvýrazněná karta proto stín nemá, jinak by ring zmizel.
                        showsAnswer
                          ? state.phase === 'correct'
                            ? 'bg-[#E5FBEF] ring-4 ring-mint'
                            : 'bg-[#EDE7FF] ring-4 ring-violet-brand'
                          : 'card-shadow bg-white'
                      } ${isWrong ? 'opacity-40' : ''}`}
                    >
                      <PictureView picture={word.picture} sizeRem={4.5} />
                      {showsAnswer && <span className="text-xl font-extrabold">{word.english}</span>}
                      {isWrong && (
                        <span className="absolute inset-0 grid place-items-center text-6xl font-extrabold text-coral" aria-hidden="true">
                          ✕
                        </span>
                      )}
                    </motion.button>
                  </li>
                )
              })}
            </motion.ul>
          </AnimatePresence>

          {state.phase === 'revealed' && (
            <motion.button
              type="button"
              autoFocus
              onClick={() => dispatch({ type: 'continueToNextRound' })}
              className="key-shadow w-full max-w-sm rounded-2xl bg-violet-brand px-6 py-4 text-2xl font-extrabold text-white landscape-short:py-2.5 landscape-short:text-xl"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {messages.common.continue}
            </motion.button>
          )}
        </section>
      </div>
    </ScreenLayout>
  )
}

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CountingHint } from '../components/CountingHint'
import { IconButton } from '../components/IconButton'
import { Mascot } from '../components/Mascot'
import { NumberHouse } from '../components/NumberHouse'
import { NumberPad } from '../components/NumberPad'
import { PictureProblem } from '../components/PictureProblem'
import { isPicturePresentation } from '../domain/pictureCounting'
import { ProgressDots } from '../components/ProgressDots'
import { ScreenLayout } from '../components/ScreenLayout'
import { TenFrameHint } from '../components/TenFrameHint'
import { useI18n } from '../i18n/I18nContext'
import type { FeedbackEffects } from '../app/useFeedbackEffects'
import { describeProblemQuestion } from '../domain/numberWords'
import {
  createExerciseState,
  exerciseReducer,
  getCurrentProblem,
  getRemainingAttempts,
  isAnswerComplete,
  isWaitingForAnswer,
  summarizeExercise,
  type ExerciseSummary,
} from '../domain/exerciseSession'
import {
  describeRevealedAnswer,
  describeStreak,
  describeWrongAnswer,
  pickPraiseMessage,
  type FeedbackMessage,
} from '../domain/feedback'
import type { ArithmeticProblem } from '../domain/types'

interface ExerciseScreenProps {
  readonly problems: readonly ArithmeticProblem[]
  readonly feedback: FeedbackEffects
  readonly onExit: () => void
  readonly onFinished: (summary: ExerciseSummary) => void
}

const AUTO_ADVANCE_DELAY_MS = 1100
const AUTO_ADVANCE_AFTER_STREAK_DELAY_MS = 1900
// Pauza před kontrolou: dítě stihne vidět, co napsalo, a přeťuknutou číslici ještě opravit.
const AUTO_SUBMIT_DELAY_MS = 1200

export function ExerciseScreen({ problems, feedback, onExit, onFinished }: ExerciseScreenProps) {
  const [state, dispatch] = useReducer(exerciseReducer, problems, createExerciseState)
  const [message, setMessage] = useState<FeedbackMessage | undefined>()
  const [isStreakCelebration, setIsStreakCelebration] = useState(false)
  const problem = getCurrentProblem(state)
  const waitingForAnswer = isWaitingForAnswer(state)
  const finishedReportedRef = useRef(false)
  const { language, messages } = useI18n()

  // Reakce na změnu fáze: zvuk, konfety, hláška maskota a předčítání.
  useEffect(() => {
    switch (state.phase) {
      case 'answering': {
        setMessage(undefined)
        setIsStreakCelebration(false)
        feedback.speak(describeProblemQuestion(problem, language))
        return
      }
      case 'retrying': {
        const lastAnswer = state.givenAnswersForCurrent[state.givenAnswersForCurrent.length - 1] ?? 0
        const wrongMessage = describeWrongAnswer(lastAnswer, problem.answer, getRemainingAttempts(state) === 1, language)
        setMessage(wrongMessage)
        feedback.tryAgain()
        feedback.speak(wrongMessage.spoken)
        return
      }
      case 'correct': {
        const streakMessage = describeStreak(state.firstTryStreak, language)
        const praise = streakMessage ?? pickPraiseMessage(Math.random, language)
        setMessage(praise)
        setIsStreakCelebration(streakMessage !== undefined)
        if (streakMessage) feedback.streak()
        else feedback.correct()
        feedback.speak(praise.spoken)
        const delay = streakMessage ? AUTO_ADVANCE_AFTER_STREAK_DELAY_MS : AUTO_ADVANCE_DELAY_MS
        const timer = window.setTimeout(() => dispatch({ type: 'continueToNextProblem' }), delay)
        return () => window.clearTimeout(timer)
      }
      case 'revealed': {
        const revealedMessage = describeRevealedAnswer(problem, language)
        setMessage(revealedMessage)
        feedback.speak(revealedMessage.spoken)
        return
      }
      case 'finished': {
        if (!finishedReportedRef.current) {
          finishedReportedRef.current = true
          onFinished(summarizeExercise(state))
        }
        return
      }
    }
    // Záměrně jen při změně fáze, příkladu nebo pokusu – ne při každém ťuknutí do klávesnice.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, state.currentIndex, state.givenAnswersForCurrent.length])

  useEffect(() => () => feedback.stopSpeaking(), [feedback])

  const typeDigit = useCallback(
    (digit: number) => {
      feedback.unlock()
      feedback.keyTap()
      dispatch({ type: 'typeDigit', digit })
    },
    [feedback],
  )
  const eraseDigit = useCallback(() => dispatch({ type: 'eraseDigit' }), [])
  const submitAnswer = useCallback(() => {
    feedback.unlock()
    dispatch({ type: 'submitAnswer' })
  }, [feedback])
  const continueToNext = useCallback(() => dispatch({ type: 'continueToNextProblem' }), [])

  const answerComplete = isAnswerComplete(state)
  useEffect(() => {
    if (!answerComplete) return
    const timer = window.setTimeout(submitAnswer, AUTO_SUBMIT_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [answerComplete, state.typedAnswer, submitAnswer])

  // Fyzická klávesnice na počítači: číslice, Backspace, Enter.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (/^[0-9]$/.test(event.key)) typeDigit(Number(event.key))
      else if (event.key === 'Backspace') eraseDigit()
      else if (event.key === 'Enter') {
        if (state.phase === 'revealed') continueToNext()
        else submitAnswer()
      } else return
      event.preventDefault()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [typeDigit, eraseDigit, submitAnswer, continueToNext, state.phase])

  const answerBoxClass = {
    answering: 'border-violet-brand/40 bg-white',
    retrying: 'border-coral bg-[#FFF1EC]',
    correct: 'border-mint bg-[#E5FBEF] text-[#1F9D63]',
    revealed: 'border-violet-brand bg-[#EDE7FF] text-violet-brand',
    finished: 'border-mint bg-white',
  }[state.phase]

  const house = problem.presentation?.kind === 'house' ? problem.presentation : undefined
  const picture = isPicturePresentation(problem.presentation) ? problem.presentation : undefined
  // U domečku nápověda skládá celek ze dvou částí (3 + 4 = 7) – tak ho děti čtou, ne jako odčítání.
  const hintProblem: ArithmeticProblem = house
    ? house.knownSide === 'left'
      ? { left: problem.right, operation: '+', right: problem.answer, answer: problem.left }
      : { left: problem.answer, operation: '+', right: problem.right, answer: problem.left }
    : problem
  // Jablíčka jsou názorná jen pro malá čísla, od šestky výš jsou přehlednější desítkové rámečky.
  const usesTenFrames = Math.max(problem.left, problem.right, problem.answer) > 5
  // Dvouciferná čísla potřebují menší písmo, aby se „15 + 4 = 19“ vešlo na šířku telefonu.
  const problemFontClass =
    Math.max(problem.left, problem.right, problem.answer) >= 10
      ? 'text-[clamp(2.25rem,min(13vw,11dvh),6rem)]'
      : 'text-[clamp(3rem,min(19vw,12dvh),7rem)]'

  const displayedAnswer = state.phase === 'revealed' ? String(problem.answer) : state.typedAnswer || '?'

  const isRevealed = state.phase === 'revealed'

  const answerBox = (
    <motion.span
      className={`grid min-w-[1.4em] place-items-center rounded-3xl border-4 px-[0.15em] py-[0.1em] transition-colors ${answerBoxClass}`}
      animate={
        state.phase === 'retrying'
          ? { x: [0, -14, 14, -10, 10, 0] }
          : state.phase === 'correct'
            ? { scale: [1, 1.2, 1] }
            : { x: 0, scale: 1 }
      }
      transition={{ duration: 0.45 }}
      key={`${state.currentIndex}-${state.givenAnswersForCurrent.length}-${state.phase}`}
      aria-live="polite"
      aria-label={state.typedAnswer ? messages.exercise.yourAnswer(state.typedAnswer) : messages.exercise.noAnswerYet}
    >
      <span className={displayedAnswer === '?' ? 'text-ink/25' : ''}>{displayedAnswer}</span>
    </motion.span>
  )

  return (
    <ScreenLayout
      fillViewport
      header={
        <>
          <IconButton label={messages.exercise.exit} icon="✕" onClick={onExit} />
          <ProgressDots totalCount={state.problems.length} currentIndex={state.currentIndex} outcomes={state.outcomes} />
          <span className="w-12 shrink-0 text-right text-lg font-extrabold text-ink/60 tabular-nums">
            {Math.min(state.currentIndex + 1, state.problems.length)}/{state.problems.length}
          </span>
        </>
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 landscape-short:grid landscape-short:grid-cols-[1fr_minmax(15rem,22rem)] landscape-short:items-center landscape-short:gap-6">
        <section
          className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-3 overflow-y-auto landscape-short:h-full landscape-short:gap-2"
          aria-label={messages.exercise.problem}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={state.currentIndex}
              className={picture ? 'flex justify-center' : `flex items-center justify-center gap-[0.25em] ${problemFontClass} leading-none font-extrabold tabular-nums`}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
            >
              {picture ? (
                <PictureProblem
                  problem={problem}
                  presentation={picture}
                  isSolved={state.phase === 'correct' || state.phase === 'revealed'}
                  answerSlot={answerBox}
                />
              ) : house ? (
                <NumberHouse total={problem.left} knownPart={problem.right} knownSide={house.knownSide} answerSlot={answerBox} />
              ) : (
                <>
                  <span>{problem.left}</span>
                  <span className="text-violet-brand">{problem.operation === '+' ? '+' : '−'}</span>
                  <span>{problem.right}</span>
                  <span className="text-ink/40">=</span>
                  {answerBox}
                </>
              )}
            </motion.div>
          </AnimatePresence>

          <div className={isRevealed ? 'landscape-short:hidden' : ''}>
            <Mascot
              message={message?.text}
              messageKey={`${state.currentIndex}-${state.phase}-${state.givenAnswersForCurrent.length}`}
              mood={state.phase === 'correct' ? 'happy' : state.phase === 'answering' ? 'neutral' : 'encouraging'}
            />
          </div>

          {isStreakCelebration && (
            <motion.p
              className="text-5xl"
              aria-hidden="true"
              initial={{ scale: 0, rotate: -30 }}
              animate={{ scale: [0, 1.4, 1], rotate: 0 }}
              transition={{ duration: 0.6 }}
            >
              🔥🏅🔥
            </motion.p>
          )}

          {/* Obrázkové úlohy nápovědu nepotřebují: předměty se po odhalení samy očíslují. */}
          {state.phase === 'revealed' &&
            !picture &&
            (usesTenFrames ? <TenFrameHint problem={hintProblem} /> : <CountingHint problem={hintProblem} />)}
        </section>

        <section className="mx-auto flex w-full max-w-sm shrink-0 flex-col gap-3" aria-label={messages.exercise.answer}>
          {/* Telefon na šířku: po odhalení zabírá nápověda celý levý sloupec, maskot je proto tady. */}
          {isRevealed && (
            <div className="hidden landscape-short:block">
              <Mascot
                message={message?.text}
                messageKey={`${state.currentIndex}-${state.phase}-${state.givenAnswersForCurrent.length}`}
                mood="encouraging"
              />
            </div>
          )}
          {state.phase === 'revealed' ? (
            <motion.button
              type="button"
              autoFocus
              onClick={continueToNext}
              className="key-shadow w-full rounded-2xl bg-violet-brand px-6 py-5 text-2xl font-extrabold text-white"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {messages.common.continue}
            </motion.button>
          ) : (
            <NumberPad
              onDigit={typeDigit}
              onErase={eraseDigit}
              onSubmit={submitAnswer}
              disabled={!waitingForAnswer}
              canSubmit={state.typedAnswer !== ''}
            />
          )}
        </section>
      </div>
    </ScreenLayout>
  )
}

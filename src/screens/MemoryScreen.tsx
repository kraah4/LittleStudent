import { useEffect, useReducer, useRef } from 'react'
import { motion } from 'motion/react'
import type { FeedbackEffects } from '../app/useFeedbackEffects'
import { IconButton } from '../components/IconButton'
import { PictureView } from '../components/PictureView'
import { ScreenLayout } from '../components/ScreenLayout'
import { createMemoryState, getPairCount, memoryReducer, type MemoryCard } from '../domain/memoryGame'
import type { VocabularyTopic } from '../domain/types'
import { requireWord } from '../domain/vocabularyLookup'
import { useI18n } from '../i18n/I18nContext'

interface MemoryScreenProps {
  readonly topic: VocabularyTopic
  readonly cards: readonly MemoryCard[]
  readonly feedback: FeedbackEffects
  readonly onExit: () => void
  readonly onFinished: (result: { readonly moves: number; readonly pairCount: number }) => void
}

/** Jak dlouho zůstane nesprávná dvojice otočená, aby si ji dítě stihlo zapamatovat. */
const MISMATCH_VISIBLE_MS = 1100
const FINISH_CELEBRATION_DELAY_MS = 700

export function MemoryScreen({ topic, cards, feedback, onExit, onFinished }: MemoryScreenProps) {
  const [state, dispatch] = useReducer(memoryReducer, cards, createMemoryState)
  const { language, messages } = useI18n()
  const previousMatchedCountRef = useRef(0)
  const finishedReportedRef = useRef(false)
  // Rodič posílá při každém vykreslení novou funkci; v efektu s časovačem chceme vždy tu poslední,
  // aniž by se časovač kvůli tomu rušil.
  const onFinishedRef = useRef(onFinished)
  onFinishedRef.current = onFinished
  const pairCount = getPairCount(state)

  useEffect(() => {
    if (state.phase !== 'mismatch') return
    feedback.tryAgain()
    const timer = window.setTimeout(() => dispatch({ type: 'hideMismatch' }), MISMATCH_VISIBLE_MS)
    return () => window.clearTimeout(timer)
  }, [state.phase, feedback])

  useEffect(() => {
    if (state.matchedWordIds.length > previousMatchedCountRef.current) feedback.correct()
    previousMatchedCountRef.current = state.matchedWordIds.length
  }, [state.matchedWordIds.length, feedback])

  useEffect(() => {
    if (state.phase !== 'finished' || finishedReportedRef.current) return
    finishedReportedRef.current = true
    // Krátká pauza, aby dítě vidělo poslední otočenou dvojici, než přijde výsledek.
    const timer = window.setTimeout(() => onFinishedRef.current({ moves: state.moves, pairCount }), FINISH_CELEBRATION_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.moves, pairCount])

  useEffect(() => () => feedback.stopSpeaking(), [feedback])

  const flipCard = (card: MemoryCard) => {
    feedback.unlock()
    const isAlreadyVisible = state.faceUpCardIds.includes(card.cardId) || state.matchedWordIds.includes(card.wordId)
    if (state.phase === 'playing' && !isAlreadyVisible) feedback.speakEnglishWord(requireWord(topic, card.wordId).english)
    dispatch({ type: 'flipCard', cardId: card.cardId })
  }

  return (
    <ScreenLayout
      fillViewport
      header={
        <>
          <IconButton label={messages.exercise.exit} icon="✕" onClick={onExit} />
          <h1 className="flex-1 truncate text-xl font-extrabold">
            <span aria-hidden="true">🃏 </span>
            {topic.title[language]}
          </h1>
          <span className="flex shrink-0 flex-col items-end text-sm font-extrabold text-ink/60 tabular-nums">
            <span>{messages.activities.memoryPairs(state.matchedWordIds.length, pairCount)}</span>
            <span>{messages.activities.memoryMoves(state.moves)}</span>
          </span>
        </>
      }
    >
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <ul
          className="grid h-full max-h-[34rem] w-full max-w-md grid-cols-3 grid-rows-4 gap-2.5 landscape-short:max-w-2xl landscape-short:grid-cols-6 landscape-short:grid-rows-2 sm:gap-3 md:max-w-xl md:grid-cols-4 md:grid-rows-3"
        >
          {state.cards.map((card, index) => {
            const isMatched = state.matchedWordIds.includes(card.wordId)
            const isFaceUp = isMatched || state.faceUpCardIds.includes(card.cardId)
            const word = requireWord(topic, card.wordId)
            return (
              <li key={card.cardId} className="[perspective:800px]">
                <motion.button
                  type="button"
                  onClick={() => flipCard(card)}
                  disabled={isMatched}
                  aria-label={isFaceUp ? messages.activities.cardFaceUp(word.english) : messages.activities.card(index + 1)}
                  className="relative size-full rounded-2xl [transform-style:preserve-3d]"
                  animate={{ rotateY: isFaceUp ? 180 : 0, scale: isMatched ? [1, 1.08, 1] : 1 }}
                  transition={{ duration: 0.35 }}
                >
                  <span className="card-shadow absolute inset-0 grid place-items-center rounded-2xl bg-gradient-to-br from-[#9B7BFF] to-[#5B8CFF] text-4xl [backface-visibility:hidden]">
                    <span aria-hidden="true">⭐</span>
                  </span>
                  <span
                    className={`card-shadow absolute inset-0 flex flex-col items-center justify-center rounded-2xl [backface-visibility:hidden] [transform:rotateY(180deg)] ${
                      isMatched ? 'bg-[#E5FBEF] ring-4 ring-mint' : 'bg-white'
                    }`}
                  >
                    <PictureView picture={word.picture} sizeRem={3.25} />
                    {isMatched && <span className="text-sm font-extrabold">{word.english}</span>}
                  </span>
                </motion.button>
              </li>
            )
          })}
        </ul>
      </div>
    </ScreenLayout>
  )
}

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { FeedbackEffects } from '../app/useFeedbackEffects'
import { ComparisonExplanation, ComparisonPrompt } from '../components/ComparisonView'
import { IconButton } from '../components/IconButton'
import { LetterGlyph } from '../components/LetterGlyph'
import {
  CircleWithMissingQuarter,
  EmojiShadow,
  LatinGridView,
  LogicPictureView,
  LogicSymbolView,
  QuarterPieceView,
  SequenceView,
} from '../components/LogicViews'
import { SafetyPicture } from '../components/SafetyPicture'
import { TrainTrack, TrainWagons } from '../components/TrainView'
import { TreePhoto } from '../components/TreePhoto'
import { TreePicture } from '../components/TreePicture'
import { Mascot } from '../components/Mascot'
import { PictureView } from '../components/PictureView'
import { PlantPicture } from '../components/PlantPicture'
import { ProgressDots } from '../components/ProgressDots'
import { ScreenLayout } from '../components/ScreenLayout'
import { choiceReducer, createChoiceState, getCurrentRound, summarizeChoiceGame, type ChoiceSummary } from '../domain/choiceSession'
import { describeStreak, describeWrongChoice, pickPraiseMessage, type FeedbackMessage } from '../domain/feedback'
import { LETTER_FORM_NAMES } from '../domain/letters'
import { logicPictureId, logicSymbolId, quarterPieceId } from '../domain/logic'
import { PLANT_PART_NAMES, requireFood } from '../domain/plants'
import { toChoiceRounds, type QuizQuestion } from '../domain/quiz'
import { describeQuizQuestion, describeRevealedQuizAnswer } from '../domain/quizFeedback'
import { parseTrainOption } from '../domain/trains'
import { TREE_GROUP_EMOJI, TREE_GROUP_NAMES, TREE_PART_NAMES, requireTreeSpecies, type TreeGroup } from '../domain/trees'
import type { ComparisonSign, PlantPart, SafetyPictureId, TreePart } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

interface QuizScreenProps {
  readonly questions: readonly QuizQuestion[]
  readonly maxAttempts: number
  readonly feedback: FeedbackEffects
  readonly voiceEnabled: boolean
  readonly onExit: () => void
  readonly onFinished: (summary: ChoiceSummary) => void
}

const AUTO_ADVANCE_DELAY_MS = 1300
const AUTO_ADVANCE_AFTER_STREAK_DELAY_MS = 2000

/**
 * Společná obrazovka pro otázky s výběrem: porovnávání, části rostliny, písmena.
 * Pravidla hry (pokusy, hvězdičky) jsou v choiceSession, tady je jen zobrazení podle druhu otázky.
 */
export function QuizScreen({ questions, maxAttempts, feedback, voiceEnabled, onExit, onFinished }: QuizScreenProps) {
  const [state, dispatch] = useReducer(choiceReducer, undefined, () =>
    createChoiceState(toChoiceRounds(questions), maxAttempts),
  )
  const [message, setMessage] = useState<FeedbackMessage | undefined>()
  const { language, messages } = useI18n()
  const finishedReportedRef = useRef(false)
  const round = getCurrentRound(state)
  const question = questions[Math.min(state.currentIndex, questions.length - 1)] as QuizQuestion
  const isWaiting = state.phase === 'answering' || state.phase === 'retrying'
  const isAnswerShown = state.phase === 'correct' || state.phase === 'revealed'

  const speakQuestion = useCallback(() => feedback.speak(describeQuizQuestion(question, language)), [feedback, question, language])

  useEffect(() => {
    switch (state.phase) {
      case 'answering':
        setMessage(undefined)
        speakQuestion()
        return
      case 'retrying': {
        const wrongMessage = describeWrongChoice(state.maxAttempts - state.wrongOptionIds.length === 1, language)
        setMessage(wrongMessage)
        feedback.tryAgain()
        feedback.speak(wrongMessage.spoken)
        return
      }
      case 'correct': {
        const streakMessage = describeStreak(state.firstTryStreak, language)
        const praise = streakMessage ?? pickPraiseMessage(Math.random, language)
        setMessage(praise)
        if (streakMessage) feedback.streak()
        else feedback.correct()
        feedback.speak(praise.spoken)
        const delay = streakMessage ? AUTO_ADVANCE_AFTER_STREAK_DELAY_MS : AUTO_ADVANCE_DELAY_MS
        const timer = window.setTimeout(() => dispatch({ type: 'continueToNextRound' }), delay)
        return () => window.clearTimeout(timer)
      }
      case 'revealed': {
        const revealedMessage = describeRevealedQuizAnswer(question, language)
        setMessage(revealedMessage)
        feedback.tryAgain()
        feedback.speak(revealedMessage.spoken)
        return
      }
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

  // Novější druhy otázek mají jako nadpis stejnou větu, jaká se čte nahlas – text a hlas se tak nerozejdou.
  // U tabulky je mluvené zadání dlouhé (vysvětluje pravidlo); na obrazovku stačí jeho konec.
  const promptHeadingText =
    question.kind === 'latin-grid'
      ? language === 'cs'
        ? 'Co patří místo otazníku?'
        : 'What goes in place of the question mark?'
      : question.kind === 'train'
        ? // Nahlas zní délka slovem, na obrazovce číslicí – tu dítě hledá i na kolejích.
          language === 'cs'
          ? `Které dva vagonky dají dohromady ${question.train.targetLength}?`
          : `Which two wagons make ${question.train.targetLength} together?`
        : describeQuizQuestion(question, language)
  const promptHeading = (
    <p className="text-center text-[clamp(1.2rem,5.5vw,1.75rem)] leading-tight font-extrabold text-ink/80">{promptHeadingText}</p>
  )

  const renderPrompt = () => {
    switch (question.kind) {
      case 'comparison':
        return (
          <>
            <p className="text-xl font-extrabold text-ink/70">
              {question.objectEmoji ? messages.quiz.whereMore : messages.quiz.chooseSign}
            </p>
            <ComparisonPrompt
              left={question.left}
              right={question.right}
              objectEmoji={question.objectEmoji}
              shownSign={isAnswerShown ? question.correctOptionId : undefined}
              signTone={state.phase === 'correct' ? 'correct' : state.phase === 'revealed' ? 'revealed' : 'waiting'}
            />
          </>
        )
      case 'plant-part':
        return (
          <p className="text-center text-[clamp(1.75rem,8vw,2.75rem)] leading-tight font-extrabold">
            {messages.quiz.whereIsPart(PLANT_PART_NAMES[question.correctOptionId][language])}
          </p>
        )
      case 'eaten-part': {
        const food = requireFood(question.foodId)
        return (
          <div className="flex items-center gap-4 landscape-short:flex-col landscape-short:gap-1">
            <span className="card-shadow grid size-28 place-items-center rounded-3xl bg-white sm:size-32 landscape-short:size-24">
              <PictureView picture={food.picture} sizeRem={5} />
            </span>
            <span className="flex flex-col">
              <span className="text-[clamp(1.75rem,8vw,2.5rem)] leading-tight font-extrabold">{food.name[language]}</span>
              <span className="text-lg font-bold text-ink/60">{messages.quiz.whichPartWeEat}</span>
            </span>
          </div>
        )
      }
      case 'letter-forms':
        return (
          <div className="flex items-center gap-4 landscape-short:flex-col landscape-short:gap-1">
            <span
              className="card-shadow grid size-28 place-items-center rounded-3xl bg-white text-7xl text-violet-brand sm:size-32 sm:text-8xl landscape-short:size-24 landscape-short:text-6xl"
              aria-label={`${question.correctOptionId}, ${LETTER_FORM_NAMES[question.shownForm][language]}`}
            >
              <LetterGlyph letter={question.correctOptionId} form={question.shownForm} />
            </span>
            <span className="flex flex-col">
              <span className="text-lg font-bold text-ink/60">{messages.quiz.findSameLetter}</span>
              <span className="text-[clamp(1.5rem,7vw,2.25rem)] leading-tight font-extrabold">
                {LETTER_FORM_NAMES[question.askedForm][language]}
              </span>
            </span>
          </div>
        )
      case 'latin-grid': {
        const answer = isAnswerShown ? question.grid.correct : undefined
        return (
          <>
            {promptHeading}
            <LatinGridView grid={question.grid} answer={answer} />
          </>
        )
      }
      case 'sequence':
        return (
          <>
            {promptHeading}
            <SequenceView items={question.sequence.items} answer={isAnswerShown ? question.sequence.correct : undefined} />
          </>
        )
      case 'shadow':
        return (
          <>
            {promptHeading}
            <span className="card-shadow grid size-[min(9rem,22dvh)] place-items-center rounded-3xl bg-white">
              <EmojiShadow
                emoji={question.shadow.emoji}
                isShadow={question.shadow.shownAs === 'shadow'}
                className="text-[min(6rem,15dvh)]"
              />
            </span>
          </>
        )
      case 'train':
        return (
          <>
            {promptHeading}
            {/* Stejné rozložení jako karty s vláčky (okraj, pole pro číslo vpravo): koleje a vagonky
                pak mají přesně stejné měřítko a dítě může délky porovnat i okem. */}
            <span className="card-shadow flex w-full max-w-md items-center gap-2 rounded-3xl bg-white p-2">
              <TrainTrack length={question.train.targetLength} className="min-w-0 flex-1" />
              <span className="w-[3.5rem] shrink-0 text-center text-[clamp(1.75rem,8vw,2.5rem)] leading-none font-extrabold text-violet-brand">
                {question.train.targetLength}
              </span>
            </span>
          </>
        )
      case 'circle-quarter':
        return (
          <>
            {promptHeading}
            <CircleWithMissingQuarter
              designId={question.circle.designId}
              missingQuarter={question.circle.missingQuarter}
              isComplete={isAnswerShown}
            />
          </>
        )
      case 'tree-part':
        return (
          <p className="text-center text-[clamp(1.75rem,8vw,2.75rem)] leading-tight font-extrabold">
            {promptHeadingText}
          </p>
        )
      case 'tree-group':
      case 'tree-fruit': {
        // U „Na kterém stromě roste…“ se ukazuje plod, jinak celý strom. U plodu jsou fotky
        // i v možnostech, proto je fotka v zadání menší, aby se pod ni vešly obě řady.
        const photoKind = question.kind === 'tree-fruit' && question.direction === 'fruit-to-tree' ? 'fruit' : 'tree'
        return (
          <>
            {promptHeading}
            <TreePhoto
              speciesId={question.speciesId}
              kind={photoKind}
              className={
                question.kind === 'tree-fruit'
                  ? 'h-[min(9rem,19dvh)] w-[min(13rem,70vw)]'
                  : 'h-[min(12rem,28dvh)] w-[min(16rem,80vw)]'
              }
            />
          </>
        )
      }
      case 'tree-name':
        return (
          <>
            {promptHeading}
            <TreePhoto
              speciesId={question.correctOptionId}
              kind={question.photoKind}
              className="h-[min(12rem,28dvh)] w-[min(16rem,80vw)]"
            />
          </>
        )
      case 'pedestrian':
        return (
          <p className="text-center text-[clamp(1.6rem,7vw,2.5rem)] leading-tight font-extrabold">{promptHeadingText}</p>
        )
    }
  }

  const renderOption = (optionId: string, showsAnswer: boolean) => {
    switch (question.kind) {
      case 'comparison':
        return <span className="text-[clamp(2.25rem,min(14vw,15dvh),4.5rem)] leading-none font-extrabold">{optionId}</span>
      case 'plant-part':
      case 'eaten-part': {
        const part = optionId as PlantPart
        // U „Kde je kořen?“ by popisek prozradil odpověď, ukáže se až po vyhodnocení.
        const showsLabel = question.kind === 'eaten-part' || showsAnswer
        return (
          <>
            <PlantPicture highlightedPart={part} className="h-[min(8rem,17dvh)] w-auto landscape-short:h-[min(5rem,20dvh)]" />
            {showsLabel && <span className="text-lg leading-none font-extrabold">{PLANT_PART_NAMES[part][language]}</span>}
          </>
        )
      }
      case 'letter-forms':
        return <LetterGlyph letter={optionId} form={question.askedForm} className="text-[clamp(2.5rem,min(16vw,18dvh),5rem)]" />
      case 'latin-grid': {
        const symbol = question.grid.options.find((option) => logicSymbolId(option) === optionId)
        return symbol && <LogicSymbolView symbol={symbol} className="size-[70%]" />
      }
      case 'sequence': {
        const picture = question.sequence.options.find((option) => logicPictureId(option) === optionId)
        return picture && <LogicPictureView picture={picture} className="size-[65%] text-[clamp(1.75rem,min(10vw,9dvh),3.5rem)]" />
      }
      case 'shadow':
        return (
          <EmojiShadow
            emoji={optionId}
            isShadow={question.shadow.shownAs === 'picture'}
            className="text-[clamp(1.75rem,min(10vw,9dvh),3.5rem)]"
          />
        )
      case 'train': {
        const wagons = parseTrainOption(optionId)
        return (
          <span className="flex w-full items-center gap-2">
            <TrainWagons wagons={wagons} className="min-w-0 flex-1" />
            {/* Součet neukazujeme předem – dítě má délku spočítat. Po odpovědi vysvětlí součet. */}
            <span className={`w-[3.5rem] shrink-0 text-center text-[clamp(1.1rem,5vw,1.5rem)] leading-none font-extrabold text-ink/70 ${showsAnswer ? '' : 'invisible'}`}>
              {wagons[0]}+{wagons[1]}
            </span>
          </span>
        )
      }
      case 'circle-quarter': {
        const piece = question.circle.options.find((option) => quarterPieceId(option) === optionId)
        return piece && <QuarterPieceView piece={piece} className="size-[60%]" />
      }
      case 'tree-part': {
        const part = optionId as TreePart
        return (
          <>
            <TreePicture highlightedPart={part} className="h-[min(8rem,17dvh)] w-auto landscape-short:h-[min(5rem,20dvh)]" />
            {showsAnswer && <span className="text-lg leading-none font-extrabold">{TREE_PART_NAMES[part][language]}</span>}
          </>
        )
      }
      case 'tree-group': {
        const group = optionId as TreeGroup
        return (
          <>
            <span className="text-[clamp(2.25rem,min(12vw,12dvh),3.5rem)] leading-none" aria-hidden="true">
              {TREE_GROUP_EMOJI[group]}
            </span>
            <span className="text-center text-base leading-tight font-extrabold">{TREE_GROUP_NAMES[group][language]}</span>
          </>
        )
      }
      case 'tree-fruit': {
        const photoKind = question.direction === 'fruit-to-tree' ? 'tree' : 'fruit'
        return (
          <>
            <TreePhoto speciesId={optionId} kind={photoKind} className="min-h-0 w-full flex-1" />
            {(question.direction === 'fruit-to-tree' || showsAnswer) && (
              <span className="text-base leading-none font-extrabold">{requireTreeSpecies(optionId).name[language]}</span>
            )}
          </>
        )
      }
      case 'tree-name':
        return <span className="text-center text-[clamp(1.2rem,5vw,1.6rem)] leading-tight font-extrabold">{requireTreeSpecies(optionId).name[language]}</span>
      case 'pedestrian':
        return <SafetyPicture pictureId={optionId as SafetyPictureId} className="size-[85%]" />
    }
  }

  const describeOption = (optionId: string, optionIndex: number): string => {
    switch (question.kind) {
      case 'comparison':
        return messages.quiz.signNames[optionId as ComparisonSign]
      case 'plant-part':
        return isAnswerShown ? PLANT_PART_NAMES[optionId as PlantPart][language] : messages.activities.card(optionIndex + 1)
      case 'eaten-part':
        return PLANT_PART_NAMES[optionId as PlantPart][language]
      case 'letter-forms':
        return optionId
      case 'tree-part':
        return isAnswerShown ? TREE_PART_NAMES[optionId as TreePart][language] : messages.activities.card(optionIndex + 1)
      case 'tree-group':
        return TREE_GROUP_NAMES[optionId as TreeGroup][language]
      case 'tree-fruit':
      case 'tree-name':
        return requireTreeSpecies(optionId).name[language]
      case 'latin-grid':
      case 'sequence':
      case 'shadow':
      case 'circle-quarter':
      case 'pedestrian':
      case 'train':
        return messages.activities.card(optionIndex + 1)
    }
  }

  // Znaménka a skupiny stromů jdou do jedné řady. Situace chodce ne – v třetině šířky by se nedaly rozeznat.
  const isComparison = question.kind === 'comparison'
  const isThreeColumn = isComparison || question.kind === 'tree-group'
  const isTwoOptions = round.optionIds.length === 2
  // Vláčky jsou dlouhé a nízké: pod sebou, aby měly stejné měřítko jako koleje. Telefon na šířku
  // má na čtyři řádky málo výšky, tam jsou ve dvou sloupcích (měřítko pak sedí jen přibližně).
  const isTrain = question.kind === 'train'
  // Logické úlohy mají velké zadání (tabulka, řada); malé možnosti v jedné řadě se pod něj vejdou.
  const isCompactRow =
    question.kind === 'latin-grid' || question.kind === 'sequence' || question.kind === 'shadow' || question.kind === 'circle-quarter'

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
      {/*
        Na výšku pod sebou: zadání, maskot, možnosti. Telefon na šířku má málo výšky, proto dva
        sloupce: vlevo zadání (a vysvětlení), vpravo maskot, možnosti a „Pokračovat“.
        justify-center-safe: když se obsah přece jen nevejde, dá se posunout, místo aby
        utekl pod horní lištu.
      */}
      <div className="flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-3 overflow-y-auto landscape-short:grid landscape-short:grid-cols-[minmax(0,1fr)_minmax(16rem,24rem)] landscape-short:content-center landscape-short:gap-6">
        <section className="flex w-full min-w-0 flex-col items-center gap-3 landscape-short:gap-2" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={state.currentIndex}
              className="flex w-full flex-col items-center gap-2"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
            >
              {renderPrompt()}
            </motion.div>
          </AnimatePresence>
          {state.phase === 'revealed' && question.kind === 'comparison' && (
            <ComparisonExplanation left={question.left} right={question.right} />
          )}
        </section>

        <section className="flex w-full max-w-md flex-col items-center gap-3 landscape-short:gap-2">
          <div className="flex items-center gap-2 self-stretch justify-center">
            {voiceEnabled && (
              <IconButton
                label={messages.activities.listenAgain}
                icon="🔊"
                onClick={() => {
                  feedback.unlock()
                  speakQuestion()
                }}
              />
            )}
            <Mascot
              message={message?.text}
              messageKey={`${state.currentIndex}-${state.phase}-${state.wrongOptionIds.length}`}
              mood={state.phase === 'correct' ? 'happy' : state.phase === 'answering' ? 'neutral' : 'encouraging'}
            />
          </div>
          <ul
            className={`grid w-full gap-3 ${isTrain ? 'grid-cols-1 landscape-short:grid-cols-2' : isCompactRow ? 'grid-cols-4' : isThreeColumn ? 'grid-cols-3' : isTwoOptions ? 'grid-cols-2' : 'grid-cols-2 landscape-short:grid-cols-4'}`}
            aria-label={messages.quiz.options}
          >
            {round.optionIds.map((optionId, optionIndex) => {
              const isWrong = state.wrongOptionIds.includes(optionId)
              const showsAnswer = optionId === round.targetId && isAnswerShown
              return (
                <li key={`${state.currentIndex}-${optionId}`}>
                  <motion.button
                    type="button"
                    disabled={!isWaiting || isWrong}
                    onClick={() => chooseOption(optionId)}
                    aria-label={describeOption(optionId, optionIndex)}
                    animate={isWrong ? { x: [0, -10, 10, -6, 6, 0] } : showsAnswer ? { scale: [1, 1.08, 1] } : {}}
                    transition={{ duration: 0.45 }}
                    className={`relative flex w-full flex-col items-center justify-center gap-1 rounded-3xl p-2 transition-colors ${
                      isComparison ? 'aspect-[4/3]' : isTrain ? 'aspect-[6/1] landscape-short:aspect-[4/1]' : isCompactRow ? 'aspect-square' : question.kind === 'tree-name' ? 'aspect-[2/1]' : question.kind === 'tree-fruit' ? 'aspect-[3/2] landscape-short:aspect-[4/5]' : 'aspect-square landscape-short:aspect-[4/5]'
                    } ${
                      // Stín karty je box-shadow stejně jako ring – zvýrazněná karta proto stín nemá, jinak by ring zmizel.
                      showsAnswer
                        ? state.phase === 'correct'
                          ? 'bg-[#E5FBEF] ring-4 ring-mint'
                          : 'bg-[#EDE7FF] ring-4 ring-violet-brand'
                        : 'card-shadow bg-white'
                    } ${isWrong ? 'opacity-40' : ''}`}
                  >
                    {renderOption(optionId, showsAnswer)}
                    {isWrong && (
                      <span className="absolute inset-0 grid place-items-center text-6xl font-extrabold text-coral" aria-hidden="true">
                        ✕
                      </span>
                    )}
                  </motion.button>
                </li>
              )
            })}
          </ul>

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

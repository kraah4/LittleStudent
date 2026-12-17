import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { findNewlyEarnedBadges, type BadgeDefinition } from '../domain/badges'
import { DEFAULT_CHOICE_RULES, generateChoiceRounds, type ChoiceRound } from '../domain/choiceSession'
import { calculateMemoryStars, createMemoryDeck, type MemoryCard } from '../domain/memoryGame'
import { LetterGlyph } from '../components/LetterGlyph'
import { EmojiShadow, LogicPictureView, LogicSymbolView, QuarterPieceView } from '../components/LogicViews'
import { SafetyPicture } from '../components/SafetyPicture'
import { requirePedestrianQuestion } from '../domain/pedestrian'
import { TREE_GROUP_NAMES, TREE_PART_NAMES, requireTreeSpecies } from '../domain/trees'
import { PLANT_PART_NAMES, requireFood } from '../domain/plants'
import { generateExerciseProblems } from '../domain/problemGenerator'
import { parseTrainOption } from '../domain/trains'
import { generatePictureProblems, isPicturePresentation, requireCountingObject } from '../domain/pictureCounting'
import { generateQuizQuestions, getQuizAttempts, type QuizQuestion } from '../domain/quiz'
import { formatComparisonSide } from '../domain/quizFeedback'
import { SUBJECTS, findSubjectById, findTopicById } from '../domain/topics'
import type {
  AppLanguage,
  ArithmeticProblem,
  ArithmeticTopic,
  QuizTopic,
  Topic,
  VocabularyActivity,
  VocabularyTopic,
} from '../domain/types'
import { findWord } from '../domain/vocabularyLookup'
import { I18nProvider } from '../i18n/I18nContext'
import { MESSAGES } from '../i18n/messages'
import { AchievementsScreen } from '../screens/AchievementsScreen'
import { DictionaryScreen } from '../screens/DictionaryScreen'
import { ExerciseScreen } from '../screens/ExerciseScreen'
import { ListenAndTapScreen } from '../screens/ListenAndTapScreen'
import { MemoryScreen } from '../screens/MemoryScreen'
import { ProfilesScreen } from '../screens/ProfilesScreen'
import { QuizScreen } from '../screens/QuizScreen'
import { ResultScreen, type ResultScore } from '../screens/ResultScreen'
import { SettingsDialog } from '../screens/SettingsDialog'
import { SubjectsScreen } from '../screens/SubjectsScreen'
import { TopicsScreen } from '../screens/TopicsScreen'
import { VocabularyActivitiesScreen } from '../screens/VocabularyActivitiesScreen'
import { loadAppLanguage, saveAppLanguage } from '../storage/languageStore'
import {
  addProfile,
  buildProgressKey,
  createDefaultSettings,
  recordCompletedExercise,
  removeProfile,
  renameProfile,
  updateProfileSettings,
  type CompletedExercise,
} from '../storage/profileStore'
import { applyAppUpdate, isAppUpdateReady, subscribeToAppUpdate } from '../services/appUpdate'
import { useAppData } from './useAppData'
import { useFeedbackEffects } from './useFeedbackEffects'
import { useScreenNavigation } from './useScreenNavigation'

/** Chyby k procvičení – podle typu aktivity jsou to příklady, nebo slovíčka. */
type MistakesToPractise =
  | { readonly kind: 'problems'; readonly problems: readonly ArithmeticProblem[] }
  | { readonly kind: 'words'; readonly wordIds: readonly string[] }
  | { readonly kind: 'questions'; readonly questions: readonly QuizQuestion[] }
  | { readonly kind: 'none' }

type ResultActivity = 'arithmetic' | 'listen-and-tap' | 'memory' | 'quiz'

type AppScreen =
  | { readonly kind: 'profiles' }
  | { readonly kind: 'subjects' }
  | { readonly kind: 'achievements' }
  | { readonly kind: 'topics'; readonly subjectId: string }
  | { readonly kind: 'vocabularyActivities'; readonly topicId: string }
  | { readonly kind: 'dictionary'; readonly topicIds: readonly string[] }
  | {
      readonly kind: 'exercise'
      readonly topicId: string
      readonly problems: readonly ArithmeticProblem[]
      readonly isPractice: boolean
      /** Mění se s každým spuštěním, aby se cvičení vždy začalo od nuly (nový React key). */
      readonly runId: number
    }
  | {
      readonly kind: 'listenAndTap'
      readonly topicId: string
      readonly rounds: readonly ChoiceRound[]
      readonly isPractice: boolean
      readonly runId: number
    }
  | { readonly kind: 'memory'; readonly topicId: string; readonly cards: readonly MemoryCard[]; readonly runId: number }
  | {
      readonly kind: 'quiz'
      readonly topicId: string
      readonly questions: readonly QuizQuestion[]
      readonly isPractice: boolean
      readonly runId: number
    }
  | {
      readonly kind: 'result'
      readonly topicId: string
      readonly activity: ResultActivity
      readonly score: ResultScore
      readonly mistakes: MistakesToPractise
      readonly isPractice: boolean
      readonly newBadges: readonly BadgeDefinition[]
    }

let nextRunId = 1

function startArithmeticExercise(topic: ArithmeticTopic): AppScreen {
  return {
    kind: 'exercise',
    topicId: topic.id,
    problems:
      topic.rules.kind === 'pictures'
        ? generatePictureProblems(topic.rules, topic.problemCount)
        : generateExerciseProblems(topic.rules, topic.problemCount),
    isPractice: false,
    runId: nextRunId++,
  }
}

function startQuiz(topic: QuizTopic, questions?: readonly QuizQuestion[]): AppScreen {
  return {
    kind: 'quiz',
    topicId: topic.id,
    questions: questions ?? generateQuizQuestions(topic.rules, topic.questionCount),
    isPractice: questions !== undefined,
    runId: nextRunId++,
  }
}

/** Jak chybu vypsat na výsledkové obrazovce – stručně, aby se seznam vešel na telefon. */
function describeQuizMistake(question: QuizQuestion, language: AppLanguage): Exclude<ReactNode, undefined> {
  switch (question.kind) {
    case 'comparison':
      return `${formatComparisonSide(question.left)} ${question.correctOptionId} ${formatComparisonSide(question.right)}`
    case 'plant-part':
      return PLANT_PART_NAMES[question.correctOptionId][language]
    case 'eaten-part': {
      const food = requireFood(question.foodId)
      const emoji = food.picture.kind === 'emoji' ? `${food.picture.emoji} ` : ''
      return `${emoji}${food.name[language]} – ${PLANT_PART_NAMES[question.correctOptionId][language]}`
    }
    case 'letter-forms':
      return (
        <span className="inline-flex items-baseline gap-2 text-2xl">
          <LetterGlyph letter={question.correctOptionId} form={question.shownForm} />
          <span className="text-base text-ink/40">→</span>
          <LetterGlyph letter={question.correctOptionId} form={question.askedForm} />
        </span>
      )
    // Logické úlohy se slovy popsat nedají, proto v přehledu chyb stojí správný obrázek.
    case 'latin-grid':
      return <LogicSymbolView symbol={question.grid.correct} className="inline-block size-8" />
    case 'sequence':
      return <LogicPictureView picture={question.sequence.correct} className="inline-grid size-8 text-2xl" />
    case 'shadow':
      return <EmojiShadow emoji={question.shadow.emoji} isShadow={false} className="text-2xl" />
    case 'train': {
      const [first, second] = parseTrainOption(question.correctOptionId)
      return `🚃 ${first} + ${second} = ${question.train.targetLength}`
    }
    case 'circle-quarter':
      return (
        <QuarterPieceView piece={{ designId: question.circle.designId, quarter: question.circle.missingQuarter }} className="inline-block size-8" />
      )
    case 'tree-part':
      return TREE_PART_NAMES[question.correctOptionId][language]
    case 'tree-group':
      return `${requireTreeSpecies(question.speciesId).name[language]} – ${TREE_GROUP_NAMES[question.correctOptionId][language]}`
    case 'tree-fruit': {
      const species = requireTreeSpecies(question.speciesId)
      return `${species.name[language]} – ${species.fruitName[language]}`
    }
    case 'tree-name':
      return requireTreeSpecies(question.correctOptionId).name[language]
    case 'pedestrian':
      return (
        <span className="inline-flex items-center gap-2">
          <SafetyPicture pictureId={question.correctOptionId} className="size-8 shrink-0" />
          {requirePedestrianQuestion(question.questionId).prompt[language]}
        </span>
      )
  }
}

function describeProblemMistake(problem: ArithmeticProblem): string {
  // Obrázkové úlohy: v přehledu chyb stojí obrázek a správný počet, ne „4 + 0 = 4“.
  const picture = problem.presentation
  if (isPicturePresentation(picture)) {
    switch (picture.kind) {
      case 'count':
        return `${requireCountingObject(picture.objectId).emoji} ${problem.answer}×`
      case 'tally':
        return `${'|'.repeat(problem.answer)} = ${problem.answer}`
      case 'hidden':
        return `${picture.objectId} ${problem.left} = ${problem.right} + ${problem.answer}`
      case 'groups':
        break
    }
  }
  // Domeček: left = celek, right = známá část, answer = chybějící část.
  if (problem.presentation?.kind === 'house') {
    const [first, second] = problem.presentation.knownSide === 'left' ? [problem.right, problem.answer] : [problem.answer, problem.right]
    return `${problem.left} = ${first} + ${second}`
  }
  return `${problem.left} ${problem.operation === '+' ? '+' : '−'} ${problem.right} = ${problem.answer}`
}

function startListenAndTap(topic: VocabularyTopic, targetWordIds?: readonly string[]): AppScreen {
  const wordIds = topic.words.map((word) => word.id)
  return {
    kind: 'listenAndTap',
    topicId: topic.id,
    rounds: generateChoiceRounds(wordIds, DEFAULT_CHOICE_RULES, Math.random, targetWordIds ?? wordIds),
    isPractice: targetWordIds !== undefined,
    runId: nextRunId++,
  }
}

function startMemory(topic: VocabularyTopic): AppScreen {
  return { kind: 'memory', topicId: topic.id, cards: createMemoryDeck(topic.words.map((word) => word.id)), runId: nextRunId++ }
}

const ALL_VOCABULARY_TOPICS: readonly VocabularyTopic[] = SUBJECTS.flatMap((subject) => subject.topics).filter(
  (topic): topic is VocabularyTopic => topic.kind === 'vocabulary',
)

function isVocabularyTopic(topic: Topic | undefined): topic is VocabularyTopic {
  return topic?.kind === 'vocabulary'
}

export function App() {
  const [appData, updateAppData] = useAppData()
  const [language, setLanguage] = useState<AppLanguage>(() => loadAppLanguage())
  const [activeProfileId, setActiveProfileId] = useState<string | undefined>()
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const navigation = useScreenNavigation<AppScreen>({ kind: 'profiles' })
  const messages = MESSAGES[language]

  const activeProfile = appData.profiles.find((profile) => profile.id === activeProfileId)
  const settings = activeProfile?.settings ?? createDefaultSettings()
  const feedback = useFeedbackEffects(settings, language)
  // Bez profilu (např. po jeho smazání) nemá smysl ukazovat nic jiného než výběr profilu.
  const screen: AppScreen = activeProfile ? navigation.currentScreen : { kind: 'profiles' }

  // Nová verze z GitHub Pages se nasadí jen v nabídce. Znovunačtení stránky uprostřed cvičení
  // by dítěti smazalo rozpracovanou sadu; výsledky dokončených sad jsou už uložené.
  const isAppUpdateWaiting = useSyncExternalStore(subscribeToAppUpdate, isAppUpdateReady)
  const isInMenu = (screen.kind === 'profiles' || screen.kind === 'subjects' || screen.kind === 'topics') && !isSettingsOpen
  useEffect(() => {
    if (isAppUpdateWaiting && isInMenu) applyAppUpdate()
  }, [isAppUpdateWaiting, isInMenu])

  // Atribut lang řídí výslovnost čteček obrazovky i dělení slov.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  const changeLanguage = (nextLanguage: AppLanguage) => {
    setLanguage(nextLanguage)
    saveAppLanguage(nextLanguage)
  }

  /** Zapíše dokončenou aktivitu a zjistí, které odznáčky dítě právě získalo. */
  const completeActivity = (exercise: CompletedExercise): readonly BadgeDefinition[] => {
    if (!activeProfile) return []
    const nextAppData = recordCompletedExercise(appData, activeProfile.id, exercise)
    const updatedProfile = nextAppData.profiles.find((profile) => profile.id === activeProfile.id)
    updateAppData(() => nextAppData)
    return updatedProfile ? findNewlyEarnedBadges(activeProfile.stats, updatedProfile.stats) : []
  }

  const describeMistakes = (topicId: string, mistakes: MistakesToPractise): readonly ReactNode[] => {
    if (mistakes.kind === 'problems') {
      return mistakes.problems.map(describeProblemMistake)
    }
    if (mistakes.kind === 'questions') {
      return mistakes.questions.map((question) => describeQuizMistake(question, language))
    }
    if (mistakes.kind === 'words') {
      const topic = findTopicById(topicId)
      if (!isVocabularyTopic(topic)) return []
      return mistakes.wordIds.map((wordId) => {
        const word = findWord(topic, wordId)
        return word ? `${word.picture.kind === 'emoji' ? `${word.picture.emoji} ` : ''}${word.english}` : wordId
      })
    }
    return []
  }

  const openTopic = (topicId: string) => {
    const topic = findTopicById(topicId)
    if (!topic) return
    if (topic.kind === 'arithmetic') navigation.navigateTo(startArithmeticExercise(topic))
    else if (topic.kind === 'quiz') navigation.navigateTo(startQuiz(topic))
    else navigation.navigateTo({ kind: 'vocabularyActivities', topicId })
  }

  const renderScreen = () => {
    if (screen.kind === 'profiles' || !activeProfile) {
      return (
        <ProfilesScreen
          profiles={appData.profiles}
          onSelectProfile={(profileId) => {
            setActiveProfileId(profileId)
            navigation.navigateTo({ kind: 'subjects' })
          }}
          onCreateProfile={(name, avatar) => updateAppData((current) => addProfile(current, name, avatar).data)}
          onDeleteProfile={(profileId) => updateAppData((current) => removeProfile(current, profileId))}
          onRenameProfile={(profileId, name, avatar) => updateAppData((current) => renameProfile(current, profileId, name, avatar))}
          onToggleLanguage={() => changeLanguage(language === 'cs' ? 'en' : 'cs')}
        />
      )
    }

    switch (screen.kind) {
      case 'subjects':
        return (
          <SubjectsScreen
            profile={activeProfile}
            onSelectSubject={(subjectId) => navigation.navigateTo({ kind: 'topics', subjectId })}
            onSwitchProfile={() => {
              setActiveProfileId(undefined)
              navigation.resetTo({ kind: 'profiles' })
            }}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenAchievements={() => navigation.navigateTo({ kind: 'achievements' })}
          />
        )
      case 'achievements':
        return <AchievementsScreen profile={activeProfile} onBack={navigation.goBack} />
      case 'topics': {
        const subject = findSubjectById(screen.subjectId)
        if (!subject) return null
        return (
          <TopicsScreen
            subject={subject}
            profile={activeProfile}
            onBack={navigation.goBack}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onSelectTopic={openTopic}
            onOpenDictionary={() =>
              navigation.navigateTo({
                kind: 'dictionary',
                topicIds: subject.topics.filter(isVocabularyTopic).map((topic) => topic.id),
              })
            }
          />
        )
      }
      case 'vocabularyActivities': {
        const topic = findTopicById(screen.topicId)
        if (!isVocabularyTopic(topic)) return null
        const openActivity = (activity: VocabularyActivity) => {
          if (activity === 'dictionary') navigation.navigateTo({ kind: 'dictionary', topicIds: [topic.id] })
          else if (activity === 'listen-and-tap') navigation.navigateTo(startListenAndTap(topic))
          else navigation.navigateTo(startMemory(topic))
        }
        return (
          <VocabularyActivitiesScreen
            topic={topic}
            profile={activeProfile}
            onSelectActivity={openActivity}
            onBack={navigation.goBack}
          />
        )
      }
      case 'dictionary':
        return (
          <DictionaryScreen
            topics={ALL_VOCABULARY_TOPICS.filter((topic) => screen.topicIds.includes(topic.id))}
            feedback={feedback}
            onBack={navigation.goBack}
          />
        )
      case 'exercise':
        return (
          <ExerciseScreen
            key={screen.runId}
            problems={screen.problems}
            feedback={feedback}
            onExit={navigation.goBack}
            onFinished={(summary) => {
              const newBadges = completeActivity({
                topicId: screen.topicId,
                isPractice: screen.isPractice,
                stars: summary.stars,
                totalCount: summary.totalCount,
                firstTryCorrectCount: summary.firstTryCorrectCount,
                solvedCount: summary.solvedCount,
                bestFirstTryStreak: summary.bestFirstTryStreak,
              })
              navigation.replaceScreen({
                kind: 'result',
                topicId: screen.topicId,
                activity: 'arithmetic',
                score: summary,
                mistakes: { kind: 'problems', problems: summary.mistakenProblems },
                isPractice: screen.isPractice,
                newBadges,
              })
            }}
          />
        )
      case 'listenAndTap': {
        const topic = findTopicById(screen.topicId)
        if (!isVocabularyTopic(topic)) return null
        return (
          <ListenAndTapScreen
            key={screen.runId}
            topic={topic}
            rounds={screen.rounds}
            feedback={feedback}
            voiceEnabled={settings.voiceEnabled}
            onExit={navigation.goBack}
            onFinished={(summary) => {
              const newBadges = completeActivity({
                topicId: buildProgressKey(topic.id, 'listen-and-tap'),
                isPractice: screen.isPractice,
                stars: summary.stars,
                totalCount: summary.totalCount,
                firstTryCorrectCount: summary.firstTryCorrectCount,
                // „Vyřešené příklady“ patří jen matematice, slovíčka se počítají zvlášť.
                solvedCount: 0,
                correctWordCount: summary.solvedCount,
                bestFirstTryStreak: summary.bestFirstTryStreak,
              })
              navigation.replaceScreen({
                kind: 'result',
                topicId: topic.id,
                activity: 'listen-and-tap',
                score: summary,
                mistakes: { kind: 'words', wordIds: summary.mistakenWordIds },
                isPractice: screen.isPractice,
                newBadges,
              })
            }}
          />
        )
      }
      case 'memory': {
        const topic = findTopicById(screen.topicId)
        if (!isVocabularyTopic(topic)) return null
        return (
          <MemoryScreen
            key={screen.runId}
            topic={topic}
            cards={screen.cards}
            feedback={feedback}
            onExit={navigation.goBack}
            onFinished={({ moves, pairCount }) => {
              const stars = calculateMemoryStars(moves, pairCount)
              const newBadges = completeActivity({
                topicId: buildProgressKey(topic.id, 'memory'),
                isPractice: false,
                stars,
                totalCount: pairCount,
                // Pexeso nemá „první pokus“; za bezchybné se počítá jen hra na minimum tahů.
                firstTryCorrectCount: moves === pairCount ? pairCount : 0,
                solvedCount: 0,
                correctWordCount: pairCount,
                bestFirstTryStreak: 0,
              })
              navigation.replaceScreen({
                kind: 'result',
                topicId: topic.id,
                activity: 'memory',
                score: {
                  stars,
                  totalCount: pairCount,
                  firstTryCorrectCount: pairCount,
                  customScoreText: messages.result.memoryScore(moves, pairCount),
                },
                mistakes: { kind: 'none' },
                isPractice: false,
                newBadges,
              })
            }}
          />
        )
      }
      case 'quiz': {
        const topic = findTopicById(screen.topicId)
        if (topic?.kind !== 'quiz') return null
        return (
          <QuizScreen
            key={screen.runId}
            questions={screen.questions}
            maxAttempts={getQuizAttempts(topic.rules)}
            feedback={feedback}
            voiceEnabled={settings.voiceEnabled}
            onExit={navigation.goBack}
            onFinished={(summary) => {
              const newBadges = completeActivity({
                topicId: topic.id,
                isPractice: screen.isPractice,
                stars: summary.stars,
                totalCount: summary.totalCount,
                firstTryCorrectCount: summary.firstTryCorrectCount,
                // Porovnávání jsou matematické příklady a počítají se do odznáčků za příklady.
                solvedCount: topic.rules.kind === 'comparison' ? summary.solvedCount : 0,
                bestFirstTryStreak: summary.bestFirstTryStreak,
              })
              navigation.replaceScreen({
                kind: 'result',
                topicId: topic.id,
                activity: 'quiz',
                score: summary,
                mistakes: {
                  kind: 'questions',
                  questions: summary.mistakenRoundIndexes.flatMap((roundIndex) => {
                    const question = screen.questions[roundIndex]
                    return question ? [question] : []
                  }),
                },
                isPractice: screen.isPractice,
                newBadges,
              })
            }}
          />
        )
      }
      case 'result': {
        const topic = findTopicById(screen.topicId)
        const { mistakes } = screen
        const playAgain = () => {
          if (!topic) return
          if (topic.kind === 'arithmetic') navigation.replaceScreen(startArithmeticExercise(topic))
          else if (topic.kind === 'quiz') navigation.replaceScreen(startQuiz(topic))
          else if (screen.activity === 'memory') navigation.replaceScreen(startMemory(topic))
          else navigation.replaceScreen(startListenAndTap(topic))
        }
        const practiseMistakes = () => {
          if (mistakes.kind === 'problems') {
            navigation.replaceScreen({
              kind: 'exercise',
              topicId: screen.topicId,
              problems: mistakes.problems,
              isPractice: true,
              runId: nextRunId++,
            })
          } else if (mistakes.kind === 'questions' && topic?.kind === 'quiz') {
            navigation.replaceScreen(startQuiz(topic, mistakes.questions))
          } else if (mistakes.kind === 'words' && isVocabularyTopic(topic)) {
            navigation.replaceScreen(startListenAndTap(topic, mistakes.wordIds))
          }
        }
        return (
          <ResultScreen
            score={screen.score}
            isPractice={screen.isPractice}
            feedback={feedback}
            newBadges={screen.newBadges}
            mistakes={describeMistakes(screen.topicId, mistakes)}
            onPracticeMistakes={mistakes.kind === 'none' ? undefined : practiseMistakes}
            onDone={navigation.goBack}
            onPlayAgain={playAgain}
          />
        )
      }
    }
  }

  return (
    <I18nProvider language={language}>
      <MotionConfig reducedMotion={settings.animationsEnabled ? 'user' : 'always'}>
        {renderScreen()}
        {isSettingsOpen && activeProfile && (
          <SettingsDialog
            profileName={activeProfile.name}
            settings={activeProfile.settings}
            onChange={(nextSettings) =>
              updateAppData((current) => updateProfileSettings(current, activeProfile.id, nextSettings))
            }
            onChangeLanguage={changeLanguage}
            onClose={() => setIsSettingsOpen(false)}
          />
        )}
      </MotionConfig>
    </I18nProvider>
  )
}

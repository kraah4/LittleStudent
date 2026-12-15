import { motion } from 'motion/react'
import { IconButton } from '../components/IconButton'
import { ScreenLayout } from '../components/ScreenLayout'
import { StarRow } from '../components/StarRow'
import { findCurrentSchoolTopic } from '../domain/englishVocabulary'
import type { StarRating, Subject, Topic, VocabularyTopic } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'
import { bestStarsForTopic, type ChildProfile } from '../storage/profileStore'
import { SUBJECT_THEME_CLASSES } from './SubjectsScreen'

interface TopicsScreenProps {
  readonly subject: Subject
  readonly profile: ChildProfile
  readonly onSelectTopic: (topicId: string) => void
  readonly onOpenDictionary: () => void
  readonly onBack: () => void
  readonly onOpenSettings: () => void
}

export function TopicsScreen({ subject, profile, onSelectTopic, onOpenDictionary, onBack, onOpenSettings }: TopicsScreenProps) {
  const { language, messages } = useI18n()
  const vocabularyTopics = subject.topics.filter((topic): topic is VocabularyTopic => topic.kind === 'vocabulary')
  const currentSchoolTopic = findCurrentSchoolTopic(vocabularyTopics, new Date())

  const describeTopic = (topic: Topic, bestStars: StarRating | undefined) => {
    if (topic.comingSoon) return <span className="text-base font-bold text-ink/50">{messages.common.comingSoonLong}</span>
    if (bestStars !== undefined) return <StarRow stars={bestStars} />
    const newText =
      topic.kind === 'arithmetic'
        ? messages.topics.newProblems(topic.problemCount)
        : topic.kind === 'quiz'
          ? messages.topics.newQuestions(topic.questionCount)
          : messages.topics.newWords(topic.words.length)
    return <span className="text-base font-bold text-violet-brand">{newText}</span>
  }

  return (
    <ScreenLayout
      header={
        <>
          <IconButton label={messages.common.back} icon="←" onClick={onBack} />
          <h1 className="flex-1 truncate text-2xl font-extrabold">
            <span aria-hidden="true">{subject.emoji} </span>
            {subject.title[language]}
          </h1>
          <IconButton label={messages.common.settings} icon="⚙️" onClick={onOpenSettings} />
        </>
      }
    >
      <ul className="grid gap-4 pt-2 pb-4 md:grid-cols-2">
        {vocabularyTopics.length > 0 && (
          <motion.li initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="md:col-span-2">
            <button
              type="button"
              onClick={onOpenDictionary}
              className={`card-shadow flex w-full items-center gap-4 rounded-[2rem] bg-gradient-to-br px-5 py-4 text-left text-white transition-transform active:scale-[0.97] ${SUBJECT_THEME_CLASSES[subject.colorTheme]}`}
            >
              <span className="text-4xl" aria-hidden="true">📖</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-xl font-extrabold">{messages.topics.dictionaryAll}</span>
                <span className="text-sm font-bold opacity-90">{messages.topics.dictionaryAllHint}</span>
              </span>
            </button>
          </motion.li>
        )}
        {subject.topics.map((topic, index) => {
          const bestStars = bestStarsForTopic(profile, topic.id)
          const schoolLabel =
            currentSchoolTopic?.topicId === topic.id
              ? currentSchoolTopic.isThisWeek
                ? messages.topics.thisWeek
                : messages.topics.lastAtSchool
              : undefined
          return (
            <motion.li
              key={topic.id}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <button
                type="button"
                disabled={topic.comingSoon}
                onClick={() => onSelectTopic(topic.id)}
                className={`card-shadow flex w-full items-center gap-4 rounded-[2rem] bg-white px-5 py-5 text-left transition-transform active:scale-[0.97] disabled:opacity-50 ${
                  schoolLabel ? 'ring-4 ring-sun' : ''
                }`}
              >
                <span
                  className={`grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-3xl ${SUBJECT_THEME_CLASSES[subject.colorTheme]}`}
                  aria-hidden="true"
                >
                  {topic.emoji}
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  {schoolLabel && <span className="text-sm font-extrabold text-coral">{schoolLabel}</span>}
                  <span className="text-xl font-extrabold sm:text-2xl">{topic.title[language]}</span>
                  {describeTopic(topic, bestStars)}
                </span>
                {!topic.comingSoon && <span className="text-3xl text-violet-brand" aria-hidden="true">▶</span>}
              </button>
            </motion.li>
          )
        })}
      </ul>
    </ScreenLayout>
  )
}

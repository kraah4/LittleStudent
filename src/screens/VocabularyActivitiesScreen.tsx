import { motion } from 'motion/react'
import { IconButton } from '../components/IconButton'
import { PictureView } from '../components/PictureView'
import { ScreenLayout } from '../components/ScreenLayout'
import { StarRow } from '../components/StarRow'
import type { VocabularyActivity, VocabularyTopic } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'
import { buildProgressKey, type ChildProfile } from '../storage/profileStore'

interface VocabularyActivitiesScreenProps {
  readonly topic: VocabularyTopic
  readonly profile: ChildProfile
  readonly onSelectActivity: (activity: VocabularyActivity) => void
  readonly onBack: () => void
}

export function VocabularyActivitiesScreen({ topic, profile, onSelectActivity, onBack }: VocabularyActivitiesScreenProps) {
  const { language, messages } = useI18n()
  const activities: readonly { activity: VocabularyActivity; emoji: string; title: string; hint: string; color: string }[] = [
    { activity: 'dictionary', emoji: '📖', title: messages.activities.dictionary, hint: messages.activities.dictionaryHint, color: 'from-[#5BC8FF] to-[#5B8CFF]' },
    { activity: 'listen-and-tap', emoji: '👂', title: messages.activities.listenAndTap, hint: messages.activities.listenAndTapHint, color: 'from-[#9B7BFF] to-[#6B8BFF]' },
    { activity: 'memory', emoji: '🃏', title: messages.activities.memory, hint: messages.activities.memoryHint, color: 'from-[#FFA95A] to-[#FF7A59]' },
  ]

  return (
    <ScreenLayout
      header={
        <>
          <IconButton label={messages.common.back} icon="←" onClick={onBack} />
          <h1 className="flex-1 truncate text-2xl font-extrabold">
            <span aria-hidden="true">{topic.emoji} </span>
            {topic.title[language]}
          </h1>
        </>
      }
    >
      <div className="flex flex-wrap justify-center gap-1 py-2" aria-hidden="true">
        {topic.words.slice(0, 8).map((word) => (
          <PictureView key={word.id} picture={word.picture} sizeRem={2.5} />
        ))}
      </div>
      <ul className="grid gap-4 pt-2 pb-4 md:grid-cols-3">
        {activities.map((item, index) => {
          const progress = item.activity === 'dictionary' ? undefined : profile.progressByTopic[buildProgressKey(topic.id, item.activity)]
          return (
            <motion.li
              key={item.activity}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.07 }}
            >
              <button
                type="button"
                onClick={() => onSelectActivity(item.activity)}
                className={`card-shadow flex w-full items-center gap-4 rounded-[2rem] bg-gradient-to-br px-5 py-5 text-left text-white transition-transform active:scale-[0.97] md:flex-col md:text-center ${item.color}`}
              >
                <span className="text-5xl drop-shadow" aria-hidden="true">{item.emoji}</span>
                <span className="flex min-w-0 flex-1 flex-col gap-1 md:items-center">
                  <span className="text-2xl font-extrabold">{item.title}</span>
                  <span className="text-sm font-bold opacity-90">{item.hint}</span>
                  {progress && (
                    <span className="mt-1 w-fit rounded-full bg-white/90 px-2 py-0.5">
                      <StarRow stars={progress.bestStars} />
                    </span>
                  )}
                </span>
              </button>
            </motion.li>
          )
        })}
      </ul>
    </ScreenLayout>
  )
}

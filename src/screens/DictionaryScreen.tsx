import { useState } from 'react'
import { motion } from 'motion/react'
import type { FeedbackEffects } from '../app/useFeedbackEffects'
import { IconButton } from '../components/IconButton'
import { PictureView } from '../components/PictureView'
import { ScreenLayout } from '../components/ScreenLayout'
import type { VocabularyTopic } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'

interface DictionaryScreenProps {
  /** Jedno téma (z aktivit tématu), nebo všechna (Slovníček – všechna témata). */
  readonly topics: readonly VocabularyTopic[]
  readonly feedback: FeedbackEffects
  readonly onBack: () => void
}

/**
 * Obrázkový slovníček rozdělený podle témat – obdoba školního „hand dictionary“.
 * Klepnutí na kartičku slovo přečte britsky; překlad se ukáže jen v české verzi aplikace.
 */
export function DictionaryScreen({ topics, feedback, onBack }: DictionaryScreenProps) {
  const { language, messages } = useI18n()
  const [lastTap, setLastTap] = useState<{ readonly wordId: string; readonly count: number } | undefined>()
  const showsTopicNavigation = topics.length > 1

  const scrollToTopic = (topicId: string) => {
    document.getElementById(`dictionary-${topicId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <ScreenLayout
      header={
        <>
          <IconButton label={messages.common.back} icon="←" onClick={onBack} />
          <h1 className="flex-1 truncate text-2xl font-extrabold">
            <span aria-hidden="true">📖 </span>
            {topics.length === 1 && topics[0] ? topics[0].title[language] : messages.activities.dictionary}
          </h1>
        </>
      }
    >
      <p className="pb-3 text-center font-bold text-ink/60">{messages.activities.tapToHear}</p>

      {showsTopicNavigation && (
        <nav className="sticky top-0 z-10 -mx-1 mb-3 flex gap-2 overflow-x-auto bg-cream/90 px-1 py-2 backdrop-blur" aria-label={messages.achievements.topics}>
          {topics.map((topic) => (
            <button
              key={topic.id}
              type="button"
              onClick={() => scrollToTopic(topic.id)}
              className="card-shadow flex shrink-0 items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-extrabold"
            >
              <span aria-hidden="true">{topic.emoji}</span>
              {topic.title[language]}
            </button>
          ))}
        </nav>
      )}

      <div className="flex flex-col gap-6 pb-6">
        {topics.map((topic) => (
          <section key={topic.id} id={`dictionary-${topic.id}`} className="scroll-mt-16" aria-labelledby={`dictionary-title-${topic.id}`}>
            {showsTopicNavigation && (
              <h2 id={`dictionary-title-${topic.id}`} className="mb-3 text-xl font-extrabold">
                <span aria-hidden="true">{topic.emoji} </span>
                {topic.title[language]}
              </h2>
            )}
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {topic.words.map((word) => (
                <li key={word.id}>
                  <motion.button
                    type="button"
                    onClick={() => {
                      feedback.unlock()
                      feedback.speakEnglishWord(word.english)
                      setLastTap((previous) => ({ wordId: word.id, count: (previous?.count ?? 0) + 1 }))
                    }}
                    animate={lastTap?.wordId === word.id ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                    transition={{ duration: 0.35 }}
                    // Nový klíč při každém klepnutí znovu spustí „poskočení“ karty.
                    key={lastTap?.wordId === word.id ? `${word.id}-${lastTap.count}` : word.id}
                    className={`card-shadow flex w-full flex-col items-center gap-1 rounded-3xl bg-white px-2 py-4 ${
                      lastTap?.wordId === word.id ? 'ring-4 ring-sky-brand' : ''
                    }`}
                  >
                    <PictureView picture={word.picture} sizeRem={4} />
                    <span className="text-xl font-extrabold">{word.english}</span>
                    {language === 'cs' && <span className="text-sm font-bold text-ink/50">{word.czech}</span>}
                    <span className="text-lg" aria-hidden="true">🔊</span>
                  </motion.button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </ScreenLayout>
  )
}

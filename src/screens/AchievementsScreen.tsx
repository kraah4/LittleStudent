import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { IconButton } from '../components/IconButton'
import { ScreenLayout } from '../components/ScreenLayout'
import { StarRow } from '../components/StarRow'
import { calculateLongestDayStreak, evaluateBadges, type BadgeStatus } from '../domain/badges'
import { SUBJECTS } from '../domain/topics'
import { useI18n } from '../i18n/I18nContext'
import { bestStarsForTopic, type ChildProfile } from '../storage/profileStore'

interface AchievementsScreenProps {
  readonly profile: ChildProfile
  readonly onBack: () => void
}

export function AchievementsScreen({ profile, onBack }: AchievementsScreenProps) {
  const { language, messages } = useI18n()
  const badgeStatuses = evaluateBadges(profile.stats)
  const earnedCount = badgeStatuses.filter((status) => status.isEarned).length
  const [selectedBadgeId, setSelectedBadgeId] = useState<string | undefined>()
  const selectedStatus = badgeStatuses.find((status) => status.badge.id === selectedBadgeId)
  const playedTopics = SUBJECTS.flatMap((subject) => subject.topics).filter(
    (topic) => bestStarsForTopic(profile, topic.id) !== undefined,
  )

  const statTiles = [
    { emoji: '⭐', value: profile.stats.totalStarsEarned, label: messages.achievements.stars },
    { emoji: '✅', value: profile.stats.solvedProblemCount, label: messages.achievements.problems },
    { emoji: '🔤', value: profile.stats.correctWordCount, label: messages.achievements.words },
    { emoji: '🔥', value: profile.stats.bestFirstTryStreak, label: messages.achievements.bestStreak },
    { emoji: '📅', value: profile.stats.practiceDays.length, label: messages.achievements.days },
  ]

  return (
    <ScreenLayout
      header={
        <>
          <IconButton label={messages.common.back} icon="←" onClick={onBack} />
          <h1 className="flex min-w-0 flex-1 items-center gap-2 text-2xl font-extrabold">
            <span aria-hidden="true">{profile.avatar}</span>
            <span className="truncate">{messages.common.achievements}</span>
          </h1>
        </>
      }
    >
      <div className="flex flex-col gap-6 pb-4">
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
          {statTiles.map((tile, index) => (
            <motion.li
              key={tile.label}
              className="card-shadow flex flex-col items-center rounded-3xl bg-white px-2 py-4"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.06 }}
            >
              <span className="text-3xl" aria-hidden="true">{tile.emoji}</span>
              <span className="text-3xl font-extrabold tabular-nums">{tile.value}</span>
              <span className="text-sm font-bold text-ink/60">{tile.label}</span>
            </motion.li>
          ))}
        </ul>

        <section aria-labelledby="badges-title">
          <h2 id="badges-title" className="mb-3 flex items-baseline justify-between text-xl font-extrabold">
            {messages.achievements.badges}
            <span className="text-base font-bold text-ink/50">
              {earnedCount} {messages.achievements.of} {badgeStatuses.length}
            </span>
          </h2>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
            {badgeStatuses.map((status, index) => (
              <motion.li
                key={status.badge.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + index * 0.03 }}
              >
                <BadgeTile
                  status={status}
                  isSelected={status.badge.id === selectedBadgeId}
                  onSelect={() => setSelectedBadgeId(status.badge.id === selectedBadgeId ? undefined : status.badge.id)}
                />
              </motion.li>
            ))}
          </ul>
          <AnimatePresence mode="wait">
            {selectedStatus && (
              <motion.p
                key={selectedStatus.badge.id}
                className="card-shadow mt-3 rounded-2xl bg-white px-4 py-3 text-center text-lg font-bold"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                aria-live="polite"
              >
                <span aria-hidden="true">{selectedStatus.badge.emoji} </span>
                {selectedStatus.badge.description[language]}{' '}
                {selectedStatus.isEarned ? '✅' : `(${selectedStatus.current} / ${selectedStatus.badge.target})`}
              </motion.p>
            )}
          </AnimatePresence>
        </section>

        <section aria-labelledby="topics-title">
          <h2 id="topics-title" className="mb-3 text-xl font-extrabold">{messages.achievements.topics}</h2>
          {playedTopics.length === 0 ? (
            <p className="rounded-2xl bg-white/70 px-4 py-3 text-center font-bold text-ink/60">
              {messages.achievements.nothingYet}
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {playedTopics.map((topic) => {
                const bestStars = bestStarsForTopic(profile, topic.id)
                if (bestStars === undefined) return null
                const playedCount = Object.entries(profile.progressByTopic)
                  .filter(([key]) => key === topic.id || key.startsWith(`${topic.id}:`))
                  .reduce((sum, [, progress]) => sum + progress.completedCount, 0)
                return (
                  <li key={topic.id} className="card-shadow flex items-center gap-3 rounded-2xl bg-white px-4 py-3">
                    <span className="text-3xl" aria-hidden="true">{topic.emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-extrabold">{topic.title[language]}</span>
                      <span className="text-sm font-bold text-ink/60">{messages.achievements.played(playedCount)}</span>
                    </span>
                    <StarRow stars={bestStars} />
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        {calculateLongestDayStreak(profile.stats.practiceDays) >= 2 && (
          <p className="text-center font-bold text-ink/60">
            {messages.achievements.longestDayStreak(calculateLongestDayStreak(profile.stats.practiceDays))}
          </p>
        )}
      </div>
    </ScreenLayout>
  )
}

interface BadgeTileProps {
  readonly status: BadgeStatus
  readonly isSelected: boolean
  readonly onSelect: () => void
}

function BadgeTile({ status, isSelected, onSelect }: BadgeTileProps) {
  const { language, messages } = useI18n()
  const { badge, isEarned, current } = status
  const progressPercent = Math.round((current / badge.target) * 100)
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={
        isEarned
          ? messages.achievements.badgeEarned(badge.title[language])
          : messages.achievements.badgeProgress(badge.title[language], current, badge.target)
      }
      className={`relative flex w-full flex-col items-center gap-1 rounded-3xl px-1 py-3 transition-transform active:scale-95 ${
        isEarned ? 'card-shadow bg-gradient-to-br from-[#FFF5CC] to-[#FFE3F1]' : 'bg-ink/5'
      } ${isSelected ? 'ring-4 ring-violet-brand' : ''}`}
    >
      <span className={`text-4xl ${isEarned ? '' : 'opacity-30 grayscale'}`} aria-hidden="true">
        {badge.emoji}
      </span>
      {!isEarned && (
        <span className="absolute top-1.5 right-2 text-base" aria-hidden="true">🔒</span>
      )}
      <span className={`text-center text-sm leading-tight font-extrabold ${isEarned ? '' : 'text-ink/50'}`}>
        {badge.title[language]}
      </span>
      {!isEarned && badge.target > 1 && (
        <span className="mt-0.5 h-1.5 w-3/4 overflow-hidden rounded-full bg-ink/10" aria-hidden="true">
          <span className="block h-full rounded-full bg-violet-brand" style={{ width: `${progressPercent}%` }} />
        </span>
      )}
    </button>
  )
}

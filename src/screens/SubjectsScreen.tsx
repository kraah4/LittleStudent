import { motion } from 'motion/react'
import { IconButton } from '../components/IconButton'
import { ScreenLayout } from '../components/ScreenLayout'
import { useI18n } from '../i18n/I18nContext'
import { SUBJECTS } from '../domain/topics'
import type { Subject } from '../domain/types'
import type { ChildProfile } from '../storage/profileStore'

export const SUBJECT_THEME_CLASSES: Record<Subject['colorTheme'], string> = {
  violet: 'from-[#9B7BFF] to-[#6B8BFF]',
  orange: 'from-[#FFA95A] to-[#FF7A59]',
  green: 'from-[#5FE3A1] to-[#2FC4A0]',
  blue: 'from-[#5BC8FF] to-[#5B8CFF]',
  pink: 'from-[#FF8FC8] to-[#FF6FB5]',
}

interface SubjectsScreenProps {
  readonly profile: ChildProfile
  readonly onSelectSubject: (subjectId: string) => void
  readonly onSwitchProfile: () => void
  readonly onOpenSettings: () => void
  readonly onOpenAchievements: () => void
}

export function SubjectsScreen({ profile, onSelectSubject, onSwitchProfile, onOpenSettings, onOpenAchievements }: SubjectsScreenProps) {
  const { language, messages } = useI18n()
  return (
    <ScreenLayout
      header={
        <>
          <button
            type="button"
            onClick={onSwitchProfile}
            className="card-shadow flex min-w-0 items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-2"
            aria-label={messages.subjects.switchProfile(profile.name)}
          >
            <span className="text-3xl" aria-hidden="true">{profile.avatar}</span>
            <span className="truncate text-lg font-bold">{profile.name}</span>
          </button>
          <span className="flex-1" />
          <IconButton label={messages.common.achievements} icon="🏆" onClick={onOpenAchievements} />
          <IconButton label={messages.common.settings} icon="⚙️" onClick={onOpenSettings} />
        </>
      }
    >
      <h1 className="py-4 text-center text-3xl font-extrabold sm:text-4xl">{messages.subjects.whatToDo}</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {SUBJECTS.map((subject, index) => (
          <motion.li
            key={subject.id}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
          >
            <button
              type="button"
              disabled={subject.comingSoon}
              onClick={() => onSelectSubject(subject.id)}
              className={`card-shadow relative flex w-full items-center gap-4 overflow-hidden rounded-[2rem] bg-gradient-to-br px-6 py-7 text-left text-white transition-transform active:scale-[0.97] disabled:opacity-55 ${SUBJECT_THEME_CLASSES[subject.colorTheme]}`}
            >
              <span className="text-6xl drop-shadow" aria-hidden="true">{subject.emoji}</span>
              <span className="text-2xl font-extrabold sm:text-3xl">{subject.title[language]}</span>
              {subject.comingSoon && (
                <span className="absolute top-3 right-4 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink">
                  {messages.common.comingSoon}
                </span>
              )}
            </button>
          </motion.li>
        ))}
      </ul>
    </ScreenLayout>
  )
}

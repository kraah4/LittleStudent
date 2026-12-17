import { useState, type FormEvent } from 'react'
import { motion } from 'motion/react'
import { ScreenLayout } from '../components/ScreenLayout'
import { useI18n } from '../i18n/I18nContext'
import {
  MAX_PROFILE_NAME_LENGTH,
  PROFILE_AVATARS,
  normalizeProfileName,
  type ChildProfile,
} from '../storage/profileStore'

interface ProfilesScreenProps {
  readonly profiles: readonly ChildProfile[]
  readonly onSelectProfile: (profileId: string) => void
  readonly onCreateProfile: (name: string, avatar: string) => void
  readonly onDeleteProfile: (profileId: string) => void
  readonly onRenameProfile: (profileId: string, name: string, avatar: string) => void
  readonly onToggleLanguage: () => void
}

export function ProfilesScreen({
  profiles,
  onSelectProfile,
  onCreateProfile,
  onDeleteProfile,
  onRenameProfile,
  onToggleLanguage,
}: ProfilesScreenProps) {
  const [isCreating, setIsCreating] = useState(profiles.length === 0)
  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState<ChildProfile | undefined>()
  const { language, messages } = useI18n()

  if (editedProfile) {
    return (
      <ProfileForm
        key={editedProfile.id}
        initialName={editedProfile.name}
        initialAvatar={editedProfile.avatar}
        title={messages.profiles.editTitle}
        submitLabel={messages.profiles.save}
        canCancel
        onCancel={() => setEditedProfile(undefined)}
        onSubmit={(name, avatar) => {
          onRenameProfile(editedProfile.id, name, avatar)
          setEditedProfile(undefined)
        }}
      />
    )
  }

  if (isCreating) {
    return (
      <ProfileForm
        initialName=""
        initialAvatar={PROFILE_AVATARS.find((candidate) => !profiles.some((profile) => profile.avatar === candidate)) ?? '🦊'}
        title={messages.profiles.greeting}
        submitLabel={messages.profiles.create}
        canCancel={profiles.length > 0}
        onCancel={() => setIsCreating(false)}
        onSubmit={(name, avatar) => {
          onCreateProfile(name, avatar)
          setIsCreating(false)
        }}
      />
    )
  }

  return (
    <ScreenLayout
      header={
        <>
          <span className="flex-1" />
          {/* Ukazuje jazyk, na který se přepne – rodič, který nerozumí aktuálnímu jazyku, ho tak najde. */}
          <button
            type="button"
            onClick={onToggleLanguage}
            className="card-shadow flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-sm font-extrabold"
            aria-label={messages.settings.language}
          >
            <span aria-hidden="true">🌍</span>
            {language === 'cs' ? 'English' : 'Čeština'}
          </button>
        </>
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-8 py-6">
        <div className="text-center">
          <p className="text-6xl" aria-hidden="true">🦊</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{messages.profiles.whoIsPlaying}</h1>
        </div>

        <ul className="grid w-full max-w-xl grid-cols-2 gap-4 sm:grid-cols-3">
          {profiles.map((profile, index) => (
            <motion.li
              key={profile.id}
              className="relative"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <button
                type="button"
                // V úpravách klepnutí profil otevře k přejmenování – stejné gesto, jaké dítě zná, jen s jiným cílem.
                onClick={() => (isEditing ? setEditedProfile(profile) : onSelectProfile(profile.id))}
                className={`card-shadow flex w-full flex-col items-center gap-2 rounded-3xl bg-white px-3 py-5 transition-transform active:scale-95 ${
                  isEditing ? 'ring-4 ring-violet-brand/30' : ''
                }`}
                aria-label={isEditing ? messages.profiles.editProfile(profile.name) : messages.profiles.playsAs(profile.name)}
              >
                {isEditing && (
                  <span className="absolute top-2 left-2 text-xl" aria-hidden="true">
                    ✏️
                  </span>
                )}
                <span className="text-6xl" aria-hidden="true">{profile.avatar}</span>
                <span className="w-full truncate text-center text-xl font-bold">{profile.name}</span>
              </button>
              {isEditing && (
                <button
                  type="button"
                  className="absolute -top-2 -right-2 grid size-10 place-items-center rounded-full bg-coral text-xl font-bold text-white shadow-lg"
                  aria-label={messages.profiles.deleteProfile(profile.name)}
                  onClick={() => {
                    if (window.confirm(messages.profiles.confirmDelete(profile.name))) onDeleteProfile(profile.id)
                  }}
                >
                  ✕
                </button>
              )}
            </motion.li>
          ))}
          {!isEditing && (
            <li>
              <button
                type="button"
                onClick={() => setIsCreating(true)}
                className="flex h-full min-h-36 w-full flex-col items-center justify-center gap-2 rounded-3xl border-4 border-dashed border-violet-brand/30 px-3 py-5 text-violet-brand transition-transform active:scale-95"
              >
                <span className="text-5xl" aria-hidden="true">➕</span>
                <span className="text-lg font-bold">{messages.profiles.add}</span>
              </button>
            </li>
          )}
        </ul>

        {isEditing && <p className="-mt-4 text-center text-base font-bold text-ink/50">{messages.profiles.editHint}</p>}

        {profiles.length > 0 && (
          <button
            type="button"
            className="rounded-full px-5 py-2 text-base font-bold text-ink/50 underline-offset-4 hover:underline"
            onClick={() => setIsEditing((editing) => !editing)}
          >
            {isEditing ? messages.common.done : messages.profiles.editProfiles}
          </button>
        )}
      </div>
    </ScreenLayout>
  )
}

interface ProfileFormProps {
  readonly initialName: string
  readonly initialAvatar: string
  readonly title: string
  readonly submitLabel: string
  readonly canCancel: boolean
  readonly onCancel: () => void
  readonly onSubmit: (name: string, avatar: string) => void
}

/** Stejný formulář pro nový profil i pro úpravu existujícího. */
function ProfileForm({ initialName, initialAvatar, title, submitLabel, canCancel, onCancel, onSubmit }: ProfileFormProps) {
  const [name, setName] = useState(initialName)
  const [avatar, setAvatar] = useState(initialAvatar)
  const normalizedName = normalizeProfileName(name)
  const { messages } = useI18n()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (normalizedName) onSubmit(normalizedName, avatar)
  }

  return (
    <ScreenLayout>
      <form onSubmit={handleSubmit} className="flex flex-1 flex-col items-center justify-center gap-6 py-6">
        <motion.span
          key={avatar}
          className="text-7xl"
          aria-hidden="true"
          initial={{ scale: 0.5, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 12 }}
        >
          {avatar}
        </motion.span>
        <h1 className="text-center text-3xl font-extrabold">{title}</h1>

        <label className="w-full max-w-sm">
          <span className="sr-only">{messages.profiles.namePlaceholder}</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={MAX_PROFILE_NAME_LENGTH}
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            placeholder={messages.profiles.namePlaceholder}
            className="card-shadow w-full rounded-2xl border-4 border-transparent bg-white px-5 py-4 text-center text-2xl font-bold outline-none focus:border-violet-brand"
          />
        </label>

        <fieldset className="w-full max-w-sm">
          <legend className="mb-3 w-full text-center text-lg font-bold text-ink/70">{messages.profiles.chooseAnimal}</legend>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
            {PROFILE_AVATARS.map((candidate) => (
              <button
                key={candidate}
                type="button"
                aria-label={messages.profiles.animalLabel(candidate)}
                aria-pressed={candidate === avatar}
                onClick={() => setAvatar(candidate)}
                className={`grid aspect-square place-items-center rounded-2xl text-4xl transition-transform active:scale-90 ${
                  candidate === avatar ? 'scale-105 bg-sun shadow-lg' : 'bg-white'
                }`}
              >
                {candidate}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex w-full max-w-sm flex-col gap-3">
          <button
            type="submit"
            disabled={!normalizedName}
            className="key-shadow rounded-2xl bg-violet-brand px-6 py-4 text-2xl font-extrabold text-white disabled:opacity-40"
          >
            {submitLabel}
          </button>
          {canCancel && (
            <button type="button" onClick={onCancel} className="py-2 text-lg font-bold text-ink/50">
              {messages.common.back}
            </button>
          )}
        </div>
      </form>
    </ScreenLayout>
  )
}

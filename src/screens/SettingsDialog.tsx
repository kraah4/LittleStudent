import { useEffect, useRef } from 'react'
import { ToggleSwitch } from '../components/ToggleSwitch'
import type { AppLanguage } from '../domain/types'
import { useI18n } from '../i18n/I18nContext'
import { MESSAGES } from '../i18n/messages'
import { isPreferredVoiceAvailable } from '../services/speech'
import type { ProfileSettings } from '../storage/profileStore'
import { PHOTO_CREDITS } from '../domain/photoCredits'
import { THIRD_PARTY_COMPONENTS } from '../domain/thirdPartyLicenses'
import { requireTreeSpecies, type TreePhotoKind } from '../domain/trees'

interface SettingsDialogProps {
  readonly profileName: string
  readonly settings: ProfileSettings
  readonly onChange: (settings: ProfileSettings) => void
  readonly onChangeLanguage: (language: AppLanguage) => void
  readonly onClose: () => void
}

// Ne vlajky: Windows je nezobrazí (ukáže jen písmena CZ/GB).
const LANGUAGE_OPTIONS: readonly { readonly language: AppLanguage; readonly flag: string }[] = [
  { language: 'cs', flag: '🦊' },
  { language: 'en', flag: '💂' },
]

/** Nativní <dialog>: zdarma řeší focus, klávesu Esc a přístupnost modálního okna. */
const PHOTO_KIND_NAMES: Readonly<Record<TreePhotoKind, Readonly<Record<AppLanguage, string>>>> = {
  tree: { cs: 'strom', en: 'tree' },
  leaf: { cs: 'list', en: 'leaf' },
  fruit: { cs: 'plod', en: 'fruit' },
}

export function SettingsDialog({ profileName, settings, onChange, onChangeLanguage, onClose }: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { language, messages } = useI18n()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const voiceHint = !isPreferredVoiceAvailable(language)
    ? messages.settings.noVoice
    : !isPreferredVoiceAvailable('en')
      ? messages.settings.noEnglishVoice
      : messages.settings.voiceHint

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(event) => {
        // Klepnutí mimo kartu (na ztmavené pozadí) dialog zavře.
        if (event.target === dialogRef.current) dialogRef.current?.close()
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(28rem,calc(100vw-2rem))] rounded-[2rem] bg-white p-0 text-ink backdrop:bg-ink/40"
      aria-labelledby="settings-title"
    >
      <div className="flex flex-col gap-3 p-5">
        <h2 id="settings-title" className="text-center text-2xl font-extrabold">
          {messages.settings.title}
        </h2>
        <p className="text-center text-sm text-ink/60">{messages.settings.appliesTo(profileName)}</p>
        <ToggleSwitch
          icon="✨"
          label={messages.settings.animations}
          description={messages.settings.animationsHint}
          checked={settings.animationsEnabled}
          onChange={(animationsEnabled) => onChange({ ...settings, animationsEnabled })}
        />
        <ToggleSwitch
          icon="🔔"
          label={messages.settings.sounds}
          description={messages.settings.soundsHint}
          checked={settings.soundsEnabled}
          onChange={(soundsEnabled) => onChange({ ...settings, soundsEnabled })}
        />
        <ToggleSwitch
          icon="🗣️"
          label={messages.settings.voice}
          description={voiceHint}
          checked={settings.voiceEnabled}
          onChange={(voiceEnabled) => onChange({ ...settings, voiceEnabled })}
        />

        <fieldset className="rounded-2xl bg-cream px-4 py-3">
          <legend className="sr-only">{messages.settings.language}</legend>
          <p className="mb-2 flex items-center gap-2 text-lg font-bold">
            <span aria-hidden="true">🌍</span>
            {messages.settings.language}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {LANGUAGE_OPTIONS.map((option) => (
              <button
                key={option.language}
                type="button"
                aria-pressed={language === option.language}
                onClick={() => onChangeLanguage(option.language)}
                className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-base font-extrabold transition-colors ${
                  language === option.language ? 'bg-violet-brand text-white' : 'bg-white'
                }`}
              >
                <span aria-hidden="true">{option.flag}</span>
                {MESSAGES[option.language].languageName}
              </button>
            ))}
          </div>
        </fieldset>

        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          className="key-shadow mt-1 rounded-2xl bg-violet-brand px-6 py-3 text-xl font-extrabold text-white"
        >
          {messages.common.done}
        </button>

        <dl className="mt-1 flex justify-center gap-4 text-xs text-ink/50" aria-label={messages.settings.about}>
          <div className="flex gap-1">
            <dt>{messages.settings.version}</dt>
            <dd className="font-bold">{__APP_VERSION__}</dd>
          </div>
          <div className="flex gap-1">
            <dt>{messages.settings.build}</dt>
            <dd className="font-mono font-bold">{__APP_BUILD__}</dd>
          </div>
        </dl>

        {/* Schované v rozbalovací části: rodiče to najdou, dětem to nepřekáží. */}
        <details className="text-xs text-ink/60">
          <summary className="cursor-pointer text-center font-bold">{messages.settings.licenses}</summary>
          <div className="mt-2 flex max-h-56 flex-col gap-3 overflow-y-auto text-left">
            <p className="font-bold">© 2026 Lukáš Tomeňuk</p>
            <p>
              {messages.settings.appLicense}{' '}
              <a href="https://www.gnu.org/licenses/gpl-3.0.html" target="_blank" rel="noreferrer" className="underline">
                GNU GPL v3
              </a>
              .
            </p>
            <section>
              <h3 className="font-bold">{messages.settings.thirdParty}</h3>
              <ul className="flex flex-col gap-1">
                {THIRD_PARTY_COMPONENTS.map((component) => (
                  <li key={component.name}>
                    <a href={component.projectUrl} target="_blank" rel="noreferrer" className="underline">
                      {component.name}
                    </a>
                    {' – © '}
                    {component.copyright},{' '}
                    <a href={component.licenseUrl} target="_blank" rel="noreferrer" className="underline">
                      {component.license}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
            {PHOTO_CREDITS.length > 0 && (
              <section>
                <h3 className="font-bold">{messages.settings.photoCredits}</h3>
                <ul className="flex flex-col gap-1">
                  {PHOTO_CREDITS.map((credit) => (
                    <li key={`${credit.speciesId}-${credit.kind}`}>
                      <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                        {requireTreeSpecies(credit.speciesId).name[language]} ({PHOTO_KIND_NAMES[credit.kind][language]})
                      </a>
                      {' – '}
                      {credit.author},{' '}
                      <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="underline">
                        {credit.license}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </details>
      </div>
    </dialog>
  )
}

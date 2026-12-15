import type { AppLanguage } from '../domain/types'
import type { KeyValueStorage } from './profileStore'

// Jazyk je nastavení zařízení, ne profilu: platí už na výběru profilu, kde ještě nikdo „nehraje“.
const LANGUAGE_STORAGE_KEY = 'little-student:language'

export function detectDeviceLanguage(): AppLanguage {
  const preferred = typeof navigator === 'undefined' ? 'cs' : navigator.language.toLowerCase()
  return preferred.startsWith('cs') || preferred.startsWith('sk') ? 'cs' : 'en'
}

export function loadAppLanguage(storage: KeyValueStorage = window.localStorage): AppLanguage {
  try {
    const stored = storage.getItem(LANGUAGE_STORAGE_KEY)
    if (stored === 'cs' || stored === 'en') return stored
  } catch {
    // Nedostupné úložiště: použijeme jazyk zařízení.
  }
  return detectDeviceLanguage()
}

export function saveAppLanguage(language: AppLanguage, storage: KeyValueStorage = window.localStorage): void {
  try {
    storage.setItem(LANGUAGE_STORAGE_KEY, language)
  } catch {
    // Jazyk se pak jen nezapamatuje.
  }
}

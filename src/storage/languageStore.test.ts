import { afterEach, describe, it, expect, vi } from 'vitest'
import type { KeyValueStorage } from './profileStore'
import { detectDeviceLanguage, loadAppLanguage, saveAppLanguage } from './languageStore'

class MemoryStorage implements KeyValueStorage {
  private readonly items = new Map<string, string>()
  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

class ThrowingStorage implements KeyValueStorage {
  getItem(): string | null {
    throw new Error('Úložiště není dostupné.')
  }
  setItem(): void {
    throw new Error('Úložiště není dostupné.')
  }
}

// V Node 21+ existuje globální navigator, jeho jazyk závisí na stroji – testy ho proto vždy nahrazují.
function stubNavigatorLanguage(language: string): void {
  vi.stubGlobal('navigator', { language })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('detectDeviceLanguage', () => {
  it.each([
    ['cs-CZ', 'cs'],
    ['cs', 'cs'],
    ['sk-SK', 'cs'],
    ['en-GB', 'en'],
    ['EN-us', 'en'],
    ['de-DE', 'en'],
  ] as const)('jazyk prohlížeče %s => %s', (browserLanguage, expected) => {
    stubNavigatorLanguage(browserLanguage)
    expect(detectDeviceLanguage()).toBe(expected)
  })

  it('bez navigatoru vrátí češtinu', () => {
    vi.stubGlobal('navigator', undefined)
    expect(detectDeviceLanguage()).toBe('cs')
  })
})

describe('loadAppLanguage / saveAppLanguage', () => {
  it('uložený jazyk se načte zpět', () => {
    stubNavigatorLanguage('cs-CZ')
    const storage = new MemoryStorage()
    saveAppLanguage('en', storage)
    expect(loadAppLanguage(storage)).toBe('en')
    saveAppLanguage('cs', storage)
    expect(loadAppLanguage(storage)).toBe('cs')
  })

  it('bez uložené hodnoty se použije jazyk zařízení', () => {
    stubNavigatorLanguage('en-GB')
    expect(loadAppLanguage(new MemoryStorage())).toBe('en')
  })

  it('neplatná uložená hodnota spadne na jazyk zařízení', () => {
    const storage = new MemoryStorage()
    storage.setItem('little-student:language', 'de')
    stubNavigatorLanguage('en-GB')
    expect(loadAppLanguage(storage)).toBe('en')
    stubNavigatorLanguage('cs-CZ')
    expect(loadAppLanguage(storage)).toBe('cs')
  })

  it('nedostupné úložiště nevyhodí chybu', () => {
    stubNavigatorLanguage('cs-CZ')
    expect(loadAppLanguage(new ThrowingStorage())).toBe('cs')
    expect(() => saveAppLanguage('en', new ThrowingStorage())).not.toThrow()
  })
})

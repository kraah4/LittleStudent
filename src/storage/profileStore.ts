import type { StarRating } from '../domain/types'

export interface ProfileSettings {
  readonly animationsEnabled: boolean
  readonly soundsEnabled: boolean
  readonly voiceEnabled: boolean
}

export interface TopicProgress {
  readonly bestStars: StarRating
  readonly completedCount: number
  readonly lastPlayedAt: string
}

/** Souhrnné statistiky dítěte – podklad pro obrazovku úspěchů a odznáčky. */
export interface ProfileStats {
  /** Dokončené běžné sady (bez procvičování chyb). */
  readonly completedSetCount: number
  readonly completedPracticeRoundCount: number
  readonly solvedProblemCount: number
  /** Správně poznaná anglická slovíčka (Poslouchej a ukaž, nalezené dvojice v pexesu). */
  readonly correctWordCount: number
  readonly totalStarsEarned: number
  readonly threeStarSetCount: number
  /** Sady bez jediné chyby. */
  readonly perfectSetCount: number
  readonly bestFirstTryStreak: number
  /** Dny cvičení jako místní datum RRRR-MM-DD, seřazené vzestupně, bez duplicit. */
  readonly practiceDays: readonly string[]
}

export const EMPTY_PROFILE_STATS: ProfileStats = {
  completedSetCount: 0,
  completedPracticeRoundCount: 0,
  solvedProblemCount: 0,
  correctWordCount: 0,
  totalStarsEarned: 0,
  threeStarSetCount: 0,
  perfectSetCount: 0,
  bestFirstTryStreak: 0,
  practiceDays: [],
}

export interface ChildProfile {
  readonly id: string
  readonly name: string
  readonly avatar: string
  readonly createdAt: string
  readonly settings: ProfileSettings
  readonly progressByTopic: Readonly<Record<string, TopicProgress>>
  readonly stats: ProfileStats
}

export interface StoredAppData {
  readonly schemaVersion: 1
  readonly profiles: readonly ChildProfile[]
}

/** Verze v klíči: při budoucí změně struktury dat půjde stará data převést, ne ztratit. */
const STORAGE_KEY = 'little-student:data:v1'

export const PROFILE_AVATARS: readonly string[] = ['🦊', '🐻', '🐰', '🐼', '🐸', '🐱', '🐶', '🦁', '🐯', '🐨', '🐵', '🦄']

export const MAX_PROFILE_NAME_LENGTH = 20

const EMPTY_DATA: StoredAppData = { schemaVersion: 1, profiles: [] }

export interface KeyValueStorage {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
}

export function createDefaultSettings(): ProfileSettings {
  // Kdo má v systému omezené animace (např. kvůli citlivosti na pohyb), začíná bez nich.
  return { animationsEnabled: !prefersReducedMotion(), soundsEnabled: true, voiceEnabled: true }
}

function isChildProfile(candidate: unknown): candidate is ChildProfile {
  if (typeof candidate !== 'object' || candidate === null) return false
  const profile = candidate as Record<string, unknown>
  return typeof profile.id === 'string' && typeof profile.name === 'string' && typeof profile.avatar === 'string'
}

export function loadAppData(storage: KeyValueStorage = window.localStorage): StoredAppData {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return EMPTY_DATA
    const parsed = JSON.parse(raw) as Partial<StoredAppData>
    if (parsed.schemaVersion !== 1 || !Array.isArray(parsed.profiles)) return EMPTY_DATA
    const defaults = createDefaultSettings()
    const profiles = parsed.profiles.filter(isChildProfile).map((profile) => ({
      ...profile,
      settings: { ...defaults, ...profile.settings },
      progressByTopic: profile.progressByTopic ?? {},
      // Profily z dřívější verze statistiky nemají – doplníme nuly, ať se dají dál používat.
      stats: { ...EMPTY_PROFILE_STATS, ...profile.stats },
    }))
    return { schemaVersion: 1, profiles }
  } catch {
    // Poškozená data nesmí aplikaci shodit – dítě by zůstalo na bílé obrazovce.
    return EMPTY_DATA
  }
}

export function saveAppData(data: StoredAppData, storage: KeyValueStorage = window.localStorage): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data))
  } catch {
    // Plné úložiště nebo anonymní režim: aplikace jede dál, jen si nepamatuje pokrok.
  }
}

function generateProfileId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function normalizeProfileName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').slice(0, MAX_PROFILE_NAME_LENGTH)
}

export function addProfile(data: StoredAppData, name: string, avatar: string): { data: StoredAppData; profile: ChildProfile } {
  const profile: ChildProfile = {
    id: generateProfileId(),
    name: normalizeProfileName(name),
    avatar,
    createdAt: new Date().toISOString(),
    settings: createDefaultSettings(),
    progressByTopic: {},
    stats: EMPTY_PROFILE_STATS,
  }
  return { data: { ...data, profiles: [...data.profiles, profile] }, profile }
}

export function removeProfile(data: StoredAppData, profileId: string): StoredAppData {
  return { ...data, profiles: data.profiles.filter((profile) => profile.id !== profileId) }
}

function updateProfile(data: StoredAppData, profileId: string, update: (profile: ChildProfile) => ChildProfile): StoredAppData {
  return { ...data, profiles: data.profiles.map((profile) => (profile.id === profileId ? update(profile) : profile)) }
}

/** Přejmenování nebo nové zvířátko; hvězdičky, odznaky i nastavení zůstávají. */
export function renameProfile(data: StoredAppData, profileId: string, name: string, avatar: string): StoredAppData {
  const normalizedName = normalizeProfileName(name)
  if (!normalizedName) return data
  return updateProfile(data, profileId, (profile) => ({ ...profile, name: normalizedName, avatar }))
}

export function updateProfileSettings(data: StoredAppData, profileId: string, settings: ProfileSettings): StoredAppData {
  return updateProfile(data, profileId, (profile) => ({ ...profile, settings }))
}

export function recordTopicResult(
  data: StoredAppData,
  profileId: string,
  topicId: string,
  stars: StarRating,
  playedAt: Date = new Date(),
): StoredAppData {
  return updateProfile(data, profileId, (profile) => {
    const previous = profile.progressByTopic[topicId]
    const progress: TopicProgress = {
      bestStars: previous ? (Math.max(previous.bestStars, stars) as StarRating) : stars,
      completedCount: (previous?.completedCount ?? 0) + 1,
      lastPlayedAt: playedAt.toISOString(),
    }
    return { ...profile, progressByTopic: { ...profile.progressByTopic, [topicId]: progress } }
  })
}

/** Místní datum (ne UTC): cvičení ve 23:30 se má počítat do dnešního dne, ne zítřejšího. */
export function toLocalDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export interface CompletedExercise {
  readonly topicId: string
  readonly isPractice: boolean
  readonly stars: StarRating
  readonly totalCount: number
  readonly firstTryCorrectCount: number
  readonly solvedCount: number
  readonly bestFirstTryStreak: number
  readonly correctWordCount?: number
}

/**
 * Zapíše dokončené cvičení do statistik. Procvičování chyb se počítá do příkladů,
 * řad a dnů, ale ne do hvězdiček – jinak by šlo hvězdičky „farmit“ na pár snadných příkladech.
 */
export function recordCompletedExercise(
  data: StoredAppData,
  profileId: string,
  exercise: CompletedExercise,
  playedAt: Date = new Date(),
): StoredAppData {
  const withTopicProgress = exercise.isPractice
    ? data
    : recordTopicResult(data, profileId, exercise.topicId, exercise.stars, playedAt)
  return updateProfile(withTopicProgress, profileId, (profile) => {
    const previous = profile.stats
    const dayKey = toLocalDateKey(playedAt)
    const practiceDays = previous.practiceDays.includes(dayKey)
      ? previous.practiceDays
      : [...previous.practiceDays, dayKey].sort()
    const isPerfect = exercise.firstTryCorrectCount === exercise.totalCount
    const stats: ProfileStats = {
      completedSetCount: previous.completedSetCount + (exercise.isPractice ? 0 : 1),
      completedPracticeRoundCount: previous.completedPracticeRoundCount + (exercise.isPractice ? 1 : 0),
      solvedProblemCount: previous.solvedProblemCount + exercise.solvedCount,
      correctWordCount: previous.correctWordCount + (exercise.correctWordCount ?? 0),
      totalStarsEarned: previous.totalStarsEarned + (exercise.isPractice ? 0 : exercise.stars),
      threeStarSetCount: previous.threeStarSetCount + (!exercise.isPractice && exercise.stars === 3 ? 1 : 0),
      perfectSetCount: previous.perfectSetCount + (!exercise.isPractice && isPerfect ? 1 : 0),
      bestFirstTryStreak: Math.max(previous.bestFirstTryStreak, exercise.bestFirstTryStreak),
      practiceDays,
    }
    return { ...profile, stats }
  })
}

/**
 * Klíč postupu: matematika má jedno cvičení na téma, angličtina víc aktivit
 * („en-winter:listen-and-tap“), proto se hvězdičky aktivit ukládají zvlášť.
 */
export function buildProgressKey(topicId: string, activity?: string): string {
  return activity ? `${topicId}:${activity}` : topicId
}

/** Nejlepší hodnocení tématu napříč jeho aktivitami (undefined = ještě nehráno). */
export function bestStarsForTopic(profile: ChildProfile, topicId: string): StarRating | undefined {
  let best: StarRating | undefined
  for (const [key, progress] of Object.entries(profile.progressByTopic)) {
    if (key !== topicId && !key.startsWith(`${topicId}:`)) continue
    if (best === undefined || progress.bestStars > best) best = progress.bestStars
  }
  return best
}

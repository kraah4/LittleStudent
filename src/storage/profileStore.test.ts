import { describe, it, expect } from 'vitest'
import type { ChildProfile, CompletedExercise, KeyValueStorage, ProfileSettings, StoredAppData } from './profileStore'
import {
  EMPTY_PROFILE_STATS,
  MAX_PROFILE_NAME_LENGTH,
  addProfile,
  renameProfile,
  bestStarsForTopic,
  buildProgressKey,
  createDefaultSettings,
  loadAppData,
  normalizeProfileName,
  recordCompletedExercise,
  recordTopicResult,
  removeProfile,
  saveAppData,
  toLocalDateKey,
  updateProfileSettings,
} from './profileStore'

class MemoryStorage implements KeyValueStorage {
  private readonly items = new Map<string, string>()
  getItem(key: string): string | null {
    return this.items.get(key) ?? null
  }
  setItem(key: string, value: string): void {
    this.items.set(key, value)
  }
}

const EMPTY: StoredAppData = { schemaVersion: 1, profiles: [] }

describe('loadAppData', () => {
  it('z prázdného úložiště vrátí žádné profily', () => {
    expect(loadAppData(new MemoryStorage()).profiles).toEqual([])
  })

  it('poškozený JSON nevyhodí chybu a vrátí prázdná data', () => {
    const storage = new MemoryStorage()
    storage.setItem('little-student:data:v1', '{not json')
    expect(loadAppData(storage)).toEqual(EMPTY)
  })

  it('data s neznámou verzí schématu ignoruje', () => {
    const storage = new MemoryStorage()
    storage.setItem('little-student:data:v1', JSON.stringify({ schemaVersion: 2, profiles: [] }))
    expect(loadAppData(storage)).toEqual(EMPTY)
  })

  it('zahodí neplatné profily a doplní chybějící nastavení a postup', () => {
    const storage = new MemoryStorage()
    const partial = { id: 'a', name: 'Anna', avatar: '🦊', createdAt: 'x' }
    storage.setItem('little-student:data:v1', JSON.stringify({ schemaVersion: 1, profiles: [partial, { id: 1 }, null] }))
    const { profiles } = loadAppData(storage)
    expect(profiles).toHaveLength(1)
    expect(profiles[0]?.settings).toEqual(createDefaultSettings())
    expect(profiles[0]?.progressByTopic).toEqual({})
  })

  it('starý profil bez statistik dostane nulové statistiky', () => {
    const storage = new MemoryStorage()
    const old = { id: 'a', name: 'Anna', avatar: '🦊', createdAt: 'x', settings: createDefaultSettings(), progressByTopic: {} }
    storage.setItem('little-student:data:v1', JSON.stringify({ schemaVersion: 1, profiles: [old] }))
    expect(loadAppData(storage).profiles[0]?.stats).toEqual(EMPTY_PROFILE_STATS)
  })

  it('částečné statistiky doplní nulami u chybějících polí', () => {
    const storage = new MemoryStorage()
    const partial = { id: 'a', name: 'Anna', avatar: '🦊', stats: { completedSetCount: 4 } }
    storage.setItem('little-student:data:v1', JSON.stringify({ schemaVersion: 1, profiles: [partial] }))
    expect(loadAppData(storage).profiles[0]?.stats).toEqual({ ...EMPTY_PROFILE_STATS, completedSetCount: 4 })
  })
})

describe('saveAppData', () => {
  it('uložení a načtení vrátí stejná data', () => {
    const storage = new MemoryStorage()
    const { data } = addProfile(EMPTY, 'Anna', '🦊')
    saveAppData(data, storage)
    expect(loadAppData(storage)).toEqual(data)
  })

  it('chybu úložiště (plná kvóta) spolkne', () => {
    const failing: KeyValueStorage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError')
      },
    }
    expect(() => saveAppData(EMPTY, failing)).not.toThrow()
  })
})

describe('addProfile', () => {
  it('ořízne a sjednotí mezery v jméně', () => {
    const { profile } = addProfile(EMPTY, '  Anna   Marie  ', '🐻')
    expect(profile.name).toBe('Anna Marie')
  })

  it('omezí jméno na 20 znaků', () => {
    const { profile } = addProfile(EMPTY, 'x'.repeat(50), '🐻')
    expect(profile.name).toHaveLength(MAX_PROFILE_NAME_LENGTH)
    expect(normalizeProfileName('y'.repeat(21))).toHaveLength(20)
  })

  it('přidá profil s výchozím nastavením a bez postupu, původní data nemění', () => {
    const { data, profile } = addProfile(EMPTY, 'Anna', '🐰')
    expect(EMPTY.profiles).toHaveLength(0)
    expect(data.profiles).toEqual([profile])
    expect(profile.settings).toEqual(createDefaultSettings())
    expect(profile.progressByTopic).toEqual({})
    expect(profile.avatar).toBe('🐰')
  })

  it('dva profily mají různá id', () => {
    const first = addProfile(EMPTY, 'A', '🐻')
    const second = addProfile(first.data, 'B', '🐻')
    expect(second.profile.id).not.toBe(first.profile.id)
    expect(second.data.profiles).toHaveLength(2)
  })
})

describe('recordTopicResult', () => {
  it('první výsledek založí postup s počtem 1', () => {
    const { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    const played = new Date('2026-01-02T10:00:00.000Z')
    const updated = recordTopicResult(data, profile.id, 'add-5', 2, played)
    expect(updated.profiles[0]?.progressByTopic['add-5']).toEqual({
      bestStars: 2,
      completedCount: 1,
      lastPlayedAt: '2026-01-02T10:00:00.000Z',
    })
  })

  it('drží nejvyšší počet hvězd a zvyšuje completedCount', () => {
    const { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    let current = recordTopicResult(data, profile.id, 'add-5', 3)
    current = recordTopicResult(current, profile.id, 'add-5', 1)
    expect(current.profiles[0]?.progressByTopic['add-5']?.bestStars).toBe(3)
    current = recordTopicResult(current, profile.id, 'add-5', 3)
    expect(current.profiles[0]?.progressByTopic['add-5']?.completedCount).toBe(3)
  })

  it('vyšší výsledek přepíše nižší nejlepší', () => {
    const { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    const current = recordTopicResult(recordTopicResult(data, profile.id, 't', 1), profile.id, 't', 2)
    expect(current.profiles[0]?.progressByTopic.t?.bestStars).toBe(2)
  })

  it('nezasáhne jiné profily ani témata', () => {
    const first = addProfile(EMPTY, 'A', '🐻')
    const second = addProfile(first.data, 'B', '🐸')
    let current = recordTopicResult(second.data, first.profile.id, 't1', 3)
    current = recordTopicResult(current, first.profile.id, 't2', 1)
    expect(current.profiles[1]?.progressByTopic).toEqual({})
    expect(Object.keys(current.profiles[0]?.progressByTopic ?? {})).toEqual(['t1', 't2'])
  })
})

describe('removeProfile a updateProfileSettings', () => {
  it('removeProfile odebere jen zvolený profil', () => {
    const first = addProfile(EMPTY, 'A', '🐻')
    const second = addProfile(first.data, 'B', '🐸')
    const result = removeProfile(second.data, first.profile.id)
    expect(result.profiles.map((profile) => profile.name)).toEqual(['B'])
  })

  it('removeProfile s neznámým id nic nezmění', () => {
    const { data } = addProfile(EMPTY, 'A', '🐻')
    expect(removeProfile(data, 'unknown').profiles).toHaveLength(1)
  })

  it('updateProfileSettings změní nastavení jen zvolenému profilu', () => {
    const first = addProfile(EMPTY, 'A', '🐻')
    const second = addProfile(first.data, 'B', '🐸')
    const settings: ProfileSettings = { animationsEnabled: false, soundsEnabled: false, voiceEnabled: false }
    const result = updateProfileSettings(second.data, first.profile.id, settings)
    expect(result.profiles[0]?.settings).toEqual(settings)
    expect(result.profiles[1]?.settings).toEqual(createDefaultSettings())
  })
})

describe('createDefaultSettings', () => {
  it('bez okna (node) zapíná animace, zvuky i hlas', () => {
    expect(createDefaultSettings()).toEqual({ animationsEnabled: true, soundsEnabled: true, voiceEnabled: true })
  })
})

describe('toLocalDateKey', () => {
  it('použije místní datum, ne UTC', () => {
    expect(toLocalDateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })

  it('doplní nuly u měsíce i dne', () => {
    expect(toLocalDateKey(new Date(2026, 2, 7, 8, 0))).toBe('2026-03-07')
  })
})

describe('recordCompletedExercise', () => {
  const regular: CompletedExercise = {
    topicId: 'add-5',
    isPractice: false,
    stars: 2,
    totalCount: 10,
    firstTryCorrectCount: 8,
    solvedCount: 9,
    bestFirstTryStreak: 6,
  }
  const playedAt = new Date(2026, 0, 5, 10, 0)

  function setup(): { data: StoredAppData; id: string } {
    const { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    return { data, id: profile.id }
  }

  it('běžná sada zapíše hvězdy, postup tématu, příklady, řadu a den', () => {
    const { data, id } = setup()
    const updated = recordCompletedExercise(data, id, regular, playedAt).profiles[0]
    expect(updated?.stats).toEqual({
      completedSetCount: 1,
      completedPracticeRoundCount: 0,
      solvedProblemCount: 9,
      correctWordCount: 0,
      totalStarsEarned: 2,
      threeStarSetCount: 0,
      perfectSetCount: 0,
      bestFirstTryStreak: 6,
      practiceDays: ['2026-01-05'],
    })
    expect(updated?.progressByTopic['add-5']?.bestStars).toBe(2)
    expect(updated?.progressByTopic['add-5']?.completedCount).toBe(1)
  })

  it('procvičování chyb nepřidá hvězdy, postup tématu ani dokončené sady', () => {
    const { data, id } = setup()
    const practice: CompletedExercise = { ...regular, isPractice: true, stars: 3, firstTryCorrectCount: 10, solvedCount: 10 }
    const updated = recordCompletedExercise(data, id, practice, playedAt).profiles[0]
    expect(updated?.progressByTopic).toEqual({})
    expect(updated?.stats).toEqual({
      ...EMPTY_PROFILE_STATS,
      completedPracticeRoundCount: 1,
      solvedProblemCount: 10,
      bestFirstTryStreak: 6,
      practiceDays: ['2026-01-05'],
    })
  })

  it('sada bez chyby a se 3 hvězdami zvýší perfect i threeStar', () => {
    const { data, id } = setup()
    const perfect: CompletedExercise = { ...regular, stars: 3, firstTryCorrectCount: 10, solvedCount: 10, bestFirstTryStreak: 10 }
    const stats = recordCompletedExercise(data, id, perfect, playedAt).profiles[0]?.stats
    expect(stats?.perfectSetCount).toBe(1)
    expect(stats?.threeStarSetCount).toBe(1)
    expect(stats?.totalStarsEarned).toBe(3)
  })

  it('sada se 3 hvězdami, ale s chybou, není perfect', () => {
    const { data, id } = setup()
    const threeStar: CompletedExercise = { ...regular, stars: 3 }
    const stats = recordCompletedExercise(data, id, threeStar, playedAt).profiles[0]?.stats
    expect(stats?.threeStarSetCount).toBe(1)
    expect(stats?.perfectSetCount).toBe(0)
  })

  it('perfektní procvičování se do perfect ani tříhvězdových sad nepočítá', () => {
    const { data, id } = setup()
    const practice: CompletedExercise = { ...regular, isPractice: true, stars: 3, firstTryCorrectCount: 10, solvedCount: 10 }
    const stats = recordCompletedExercise(data, id, practice, playedAt).profiles[0]?.stats
    expect(stats?.perfectSetCount).toBe(0)
    expect(stats?.threeStarSetCount).toBe(0)
  })

  it('statistiky se sčítají a nejlepší řada drží maximum', () => {
    const { data, id } = setup()
    let current = recordCompletedExercise(data, id, regular, playedAt)
    current = recordCompletedExercise(current, id, { ...regular, bestFirstTryStreak: 3, solvedCount: 5 }, playedAt)
    const stats = current.profiles[0]?.stats
    expect(stats?.completedSetCount).toBe(2)
    expect(stats?.solvedProblemCount).toBe(14)
    expect(stats?.bestFirstTryStreak).toBe(6)
  })

  it('stejný den se do practiceDays nezapíše dvakrát', () => {
    const { data, id } = setup()
    let current = recordCompletedExercise(data, id, regular, new Date(2026, 0, 5, 8, 0))
    current = recordCompletedExercise(current, id, regular, new Date(2026, 0, 5, 20, 0))
    expect(current.profiles[0]?.stats.practiceDays).toEqual(['2026-01-05'])
  })

  it('practiceDays zůstávají seřazené i při zápisu staršího dne', () => {
    const { data, id } = setup()
    let current = recordCompletedExercise(data, id, regular, new Date(2026, 0, 7, 8, 0))
    current = recordCompletedExercise(current, id, regular, new Date(2026, 0, 5, 8, 0))
    current = recordCompletedExercise(current, id, regular, new Date(2026, 0, 6, 8, 0))
    expect(current.profiles[0]?.stats.practiceDays).toEqual(['2026-01-05', '2026-01-06', '2026-01-07'])
  })

  it('nezasáhne jiný profil', () => {
    const first = addProfile(EMPTY, 'A', '🐻')
    const second = addProfile(first.data, 'B', '🐸')
    const updated = recordCompletedExercise(second.data, first.profile.id, regular, playedAt)
    expect(updated.profiles[1]?.stats).toEqual(EMPTY_PROFILE_STATS)
  })
})

describe('correctWordCount', () => {
  it('recordCompletedExercise přičte slovíčka a bez pole nechá počet beze změny', () => {
    const { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    const base: CompletedExercise = {
      topicId: 'en-winter',
      isPractice: false,
      stars: 3,
      totalCount: 7,
      firstTryCorrectCount: 7,
      solvedCount: 0,
      bestFirstTryStreak: 7,
    }
    const playedAt = new Date(2026, 11, 9, 10)
    const first = recordCompletedExercise(data, profile.id, { ...base, correctWordCount: 7 }, playedAt)
    expect(first.profiles[0]?.stats.correctWordCount).toBe(7)
    const second = recordCompletedExercise(first, profile.id, { ...base, correctWordCount: 5 }, playedAt)
    expect(second.profiles[0]?.stats.correctWordCount).toBe(12)
    const third = recordCompletedExercise(second, profile.id, base, playedAt)
    expect(third.profiles[0]?.stats.correctWordCount).toBe(12)
  })

  it('profil uložený bez correctWordCount se načte s nulou', () => {
    const storage = new MemoryStorage()
    const { data } = addProfile(EMPTY, 'Anna', '🐻')
    const { correctWordCount: _omitted, ...legacyStats } = EMPTY_PROFILE_STATS
    const legacy = { ...data, profiles: data.profiles.map((profile) => ({ ...profile, stats: legacyStats })) }
    storage.setItem('little-student:data:v1', JSON.stringify(legacy))
    expect(loadAppData(storage).profiles[0]?.stats.correctWordCount).toBe(0)
  })
})

describe('buildProgressKey a bestStarsForTopic', () => {
  it('buildProgressKey bez aktivity vrací jen téma, s aktivitou přidá dvojtečku', () => {
    expect(buildProgressKey('add-sub-5')).toBe('add-sub-5')
    expect(buildProgressKey('en-winter', 'memory')).toBe('en-winter:memory')
  })

  it('bestStarsForTopic bere maximum přes aktivity a nezahrnuje téma s podobným prefixem', () => {
    let { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    data = recordTopicResult(data, profile.id, buildProgressKey('en-winter', 'memory'), 1)
    data = recordTopicResult(data, profile.id, buildProgressKey('en-winter', 'listen-and-tap'), 2)
    data = recordTopicResult(data, profile.id, 'en-winter-extra', 3)
    const current = data.profiles[0]
    if (!current) throw new Error('Profil chybí.')
    expect(bestStarsForTopic(current, 'en-winter')).toBe(2)
    expect(bestStarsForTopic(current, 'en-winter-extra')).toBe(3)
    expect(bestStarsForTopic(current, 'en-opposites')).toBeUndefined()
  })

  it('bestStarsForTopic najde i klíč bez aktivity (matematika)', () => {
    let { data, profile } = addProfile(EMPTY, 'Anna', '🐻')
    data = recordTopicResult(data, profile.id, 'add-sub-5', 0)
    expect(bestStarsForTopic(data.profiles[0] as ChildProfile, 'add-sub-5')).toBe(0)
  })
})

describe('renameProfile', () => {
  it('změní jméno a zvířátko, hvězdičky a nastavení zůstanou', () => {
    const { data, profile } = addProfile(EMPTY, 'Ema', '🦊')
    const withStars = recordTopicResult(data, profile.id, 'add-sub-5', 3)
    const renamed = renameProfile(withStars, profile.id, '  Emička  ', '🐼')
    const [updated] = renamed.profiles
    expect(updated?.name).toBe('Emička')
    expect(updated?.avatar).toBe('🐼')
    expect(updated?.progressByTopic).toEqual(withStars.profiles[0]?.progressByTopic)
    expect(updated?.settings).toEqual(profile.settings)
  })

  it('prázdné jméno profil nezmění', () => {
    const { data, profile } = addProfile(EMPTY, 'Ema', '🦊')
    expect(renameProfile(data, profile.id, '   ', '🐼')).toBe(data)
  })
})

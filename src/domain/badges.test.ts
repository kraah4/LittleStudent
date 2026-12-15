import { describe, it, expect } from 'vitest'
import type { ProfileStats } from '../storage/profileStore'
import { EMPTY_PROFILE_STATS } from '../storage/profileStore'
import { BADGES, calculateLongestDayStreak, evaluateBadges, findNewlyEarnedBadges } from './badges'

function statsWith(overrides: Partial<ProfileStats>): ProfileStats {
  return { ...EMPTY_PROFILE_STATS, ...overrides }
}

describe('calculateLongestDayStreak', () => {
  it('prázdný seznam dává 0', () => {
    expect(calculateLongestDayStreak([])).toBe(0)
  })

  it('jeden den dává 1', () => {
    expect(calculateLongestDayStreak(['2026-01-05'])).toBe(1)
  })

  it('po sobě jdoucí dny se sčítají', () => {
    expect(calculateLongestDayStreak(['2026-01-05', '2026-01-06', '2026-01-07'])).toBe(3)
  })

  it('řada pokračuje přes hranici měsíce', () => {
    expect(calculateLongestDayStreak(['2026-01-31', '2026-02-01'])).toBe(2)
  })

  it('mezera řadu přeruší a vrací se nejdelší', () => {
    expect(calculateLongestDayStreak(['2026-01-01', '2026-01-02', '2026-01-04', '2026-01-05', '2026-01-06'])).toBe(3)
  })

  it('duplicity se ignorují', () => {
    expect(calculateLongestDayStreak(['2026-01-05', '2026-01-05', '2026-01-06'])).toBe(2)
  })

  it('neseřazený vstup se zpracuje správně', () => {
    expect(calculateLongestDayStreak(['2026-01-07', '2026-01-05', '2026-01-06'])).toBe(3)
  })

  it('řada přes změnu letního času zůstane souvislá', () => {
    expect(calculateLongestDayStreak(['2026-03-28', '2026-03-29', '2026-03-30'])).toBe(3)
  })
})

describe('evaluateBadges', () => {
  it('s prázdnými statistikami nemá žádný odznáček získaný', () => {
    const statuses = evaluateBadges(EMPTY_PROFILE_STATS)
    expect(statuses).toHaveLength(BADGES.length)
    expect(statuses.every((status) => !status.isEarned)).toBe(true)
    expect(statuses.every((status) => status.current === 0)).toBe(true)
  })

  it('aktuální hodnota je shora omezená cílem', () => {
    const statuses = evaluateBadges(statsWith({ solvedProblemCount: 10_000 }))
    for (const status of statuses) {
      expect(status.current).toBeLessThanOrEqual(status.badge.target)
    }
    const problems50 = statuses.find((status) => status.badge.id === 'problems-50')
    expect(problems50?.current).toBe(50)
    expect(problems50?.isEarned).toBe(true)
  })

  it('částečný postup ukazuje aktuální hodnotu bez získání', () => {
    const status = evaluateBadges(statsWith({ solvedProblemCount: 20 })).find((item) => item.badge.id === 'problems-50')
    expect(status?.current).toBe(20)
    expect(status?.isEarned).toBe(false)
  })

  it('odznáček dnů v řadě vychází z po sobě jdoucích dní, ne z jejich počtu', () => {
    const scattered = statsWith({ practiceDays: ['2026-01-01', '2026-01-03', '2026-01-05', '2026-01-07', '2026-01-09'] })
    const status = evaluateBadges(scattered).find((item) => item.badge.id === 'day-streak-5')
    expect(status?.current).toBe(1)
    expect(status?.isEarned).toBe(false)
  })
})

describe('findNewlyEarnedBadges', () => {
  it('vrátí jen nově získané odznáčky', () => {
    const newly = findNewlyEarnedBadges(EMPTY_PROFILE_STATS, statsWith({ completedSetCount: 1 }))
    expect(newly.map((badge) => badge.id)).toEqual(['first-set'])
  })

  it('už dříve získaný odznáček znovu nevrací', () => {
    const before = statsWith({ completedSetCount: 1 })
    const after = statsWith({ completedSetCount: 2 })
    expect(findNewlyEarnedBadges(before, after)).toEqual([])
  })

  it('vrátí víc odznáčků najednou', () => {
    const after = statsWith({ completedSetCount: 1, threeStarSetCount: 1, perfectSetCount: 1 })
    const ids = findNewlyEarnedBadges(EMPTY_PROFILE_STATS, after).map((badge) => badge.id)
    expect(ids).toEqual(['first-set', 'three-stars', 'perfect-set'])
  })

  it('beze změny nic nevrací', () => {
    expect(findNewlyEarnedBadges(EMPTY_PROFILE_STATS, EMPTY_PROFILE_STATS)).toEqual([])
  })
})

describe('BADGES', () => {
  it('všechna id jsou unikátní', () => {
    const ids = BADGES.map((badge) => badge.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('každý odznáček má kladný cíl', () => {
    expect(BADGES.every((badge) => badge.target > 0)).toBe(true)
  })
})

describe('BADGES - lokalizace a slovíčka', () => {
  it('každý odznáček má neprázdný český i anglický název a popis', () => {
    for (const badge of BADGES) {
      expect(badge.title.cs.trim(), `${badge.id} title.cs`).not.toBe('')
      expect(badge.title.en.trim(), `${badge.id} title.en`).not.toBe('')
      expect(badge.description.cs.trim(), `${badge.id} description.cs`).not.toBe('')
      expect(badge.description.en.trim(), `${badge.id} description.en`).not.toBe('')
    }
  })

  it('words-20 se získá při 20 správných slovíčkách, ne dřív', () => {
    const find = (stats: ProfileStats) => evaluateBadges(stats).find((status) => status.badge.id === 'words-20')
    expect(find(statsWith({ correctWordCount: 19 }))?.isEarned).toBe(false)
    expect(find(statsWith({ correctWordCount: 19 }))?.current).toBe(19)
    expect(find(statsWith({ correctWordCount: 20 }))?.isEarned).toBe(true)
  })

  it('words-100 se získá až při 100 slovíčkách a words-20 ho nespouští', () => {
    const at20 = findNewlyEarnedBadges(EMPTY_PROFILE_STATS, statsWith({ correctWordCount: 20 })).map((badge) => badge.id)
    expect(at20).toEqual(['words-20'])
    const at100 = findNewlyEarnedBadges(EMPTY_PROFILE_STATS, statsWith({ correctWordCount: 100 })).map((badge) => badge.id)
    expect(at100).toEqual(['words-20', 'words-100'])
  })
})

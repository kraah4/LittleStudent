import { describe, it, expect } from 'vitest'
import {
  TREE_GROUPS,
  TREE_GROUP_EMOJI,
  TREE_GROUP_NAMES,
  TREE_PARTS,
  TREE_PART_NAMES,
  TREE_SPECIES,
  requireTreeSpecies,
  treePhotoUrl,
} from './trees'

describe('data stromů', () => {
  it('každá část stromu má název v obou jazycích', () => {
    for (const part of TREE_PARTS) {
      expect(TREE_PART_NAMES[part].cs.length).toBeGreaterThan(0)
      expect(TREE_PART_NAMES[part].en.length).toBeGreaterThan(0)
    }
  })

  it('každá skupina má název i emoji', () => {
    for (const group of TREE_GROUPS) {
      expect(TREE_GROUP_NAMES[group].cs.length).toBeGreaterThan(0)
      expect(TREE_GROUP_EMOJI[group].length).toBeGreaterThan(0)
    }
  })

  it('druhy mají unikátní id a zastoupené jsou všechny tři skupiny', () => {
    const ids = TREE_SPECIES.map((species) => species.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(new Set(TREE_SPECIES.map((species) => species.group))).toEqual(new Set(TREE_GROUPS))
  })

  it('v každé skupině jsou aspoň dva druhy, aby šlo vybrat chytáky ze stejné skupiny', () => {
    for (const group of TREE_GROUPS) {
      expect(TREE_SPECIES.filter((species) => species.group === group).length).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('requireTreeSpecies', () => {
  it('najde druh a u neznámého vyhodí chybu', () => {
    expect(requireTreeSpecies('dub').group).toBe('broadleaf')
    expect(() => requireTreeSpecies('neexistuje')).toThrow()
  })
})

describe('treePhotoUrl', () => {
  it('skládá cestu k fotce podle druhu a typu', () => {
    expect(treePhotoUrl('dub', 'leaf')).toMatch(/photos\/trees\/dub-leaf\.jpg$/)
  })
})

import type { LocalizedText, TreePart } from './types'

export const TREE_PARTS: readonly TreePart[] = ['roots', 'trunk', 'crown', 'branches', 'leaves', 'fruit']

export const TREE_PART_NAMES: Readonly<Record<TreePart, LocalizedText>> = {
  roots: { cs: 'kořeny', en: 'roots' },
  trunk: { cs: 'kmen', en: 'trunk' },
  crown: { cs: 'koruna', en: 'crown' },
  branches: { cs: 'větve', en: 'branches' },
  leaves: { cs: 'listy', en: 'leaves' },
  fruit: { cs: 'plody', en: 'fruit' },
}

export type TreeGroup = 'broadleaf' | 'conifer' | 'shrub'
export const TREE_GROUPS: readonly TreeGroup[] = ['broadleaf', 'conifer', 'shrub']

export const TREE_GROUP_NAMES: Readonly<Record<TreeGroup, LocalizedText>> = {
  broadleaf: { cs: 'listnatý strom', en: 'broadleaf tree' },
  conifer: { cs: 'jehličnatý strom', en: 'conifer' },
  shrub: { cs: 'keř', en: 'shrub' },
}

export const TREE_GROUP_EMOJI: Readonly<Record<TreeGroup, string>> = { broadleaf: '🌳', conifer: '🌲', shrub: '🌿' }

export type TreePhotoKind = 'tree' | 'leaf' | 'fruit'

export interface TreeSpecies {
  readonly id: string
  readonly name: LocalizedText
  readonly group: TreeGroup
  readonly fruitName: LocalizedText
}

/**
 * Stromy a keře z okolí školy, které se v první třídě poznávají. Fotky leží
 * v public/photos/trees/<id>-<druh>.jpg, autoři jsou v PHOTO_CREDITS.
 */
export const TREE_SPECIES: readonly TreeSpecies[] = [
  { id: 'dub', name: { cs: 'dub', en: 'oak' }, group: 'broadleaf', fruitName: { cs: 'žalud', en: 'acorn' } },
  { id: 'buk', name: { cs: 'buk', en: 'beech' }, group: 'broadleaf', fruitName: { cs: 'bukvice', en: 'beechnut' } },
  { id: 'lipa', name: { cs: 'lípa', en: 'lime tree' }, group: 'broadleaf', fruitName: { cs: 'lipové oříšky', en: 'lime seeds' } },
  { id: 'javor', name: { cs: 'javor', en: 'maple' }, group: 'broadleaf', fruitName: { cs: 'nažky (nosánky)', en: 'maple keys' } },
  { id: 'jirovec', name: { cs: 'jírovec (kaštan)', en: 'horse chestnut' }, group: 'broadleaf', fruitName: { cs: 'kaštan', en: 'conker' } },
  { id: 'briza', name: { cs: 'bříza', en: 'birch' }, group: 'broadleaf', fruitName: { cs: 'jehnědy', en: 'catkins' } },
  { id: 'jablon', name: { cs: 'jabloň', en: 'apple tree' }, group: 'broadleaf', fruitName: { cs: 'jablko', en: 'apple' } },
  { id: 'smrk', name: { cs: 'smrk', en: 'spruce' }, group: 'conifer', fruitName: { cs: 'šiška', en: 'spruce cone' } },
  { id: 'borovice', name: { cs: 'borovice', en: 'pine' }, group: 'conifer', fruitName: { cs: 'šiška', en: 'pine cone' } },
  { id: 'jedle', name: { cs: 'jedle', en: 'fir' }, group: 'conifer', fruitName: { cs: 'šiška', en: 'fir cone' } },
  { id: 'liska', name: { cs: 'líska', en: 'hazel' }, group: 'shrub', fruitName: { cs: 'lískový oříšek', en: 'hazelnut' } },
  { id: 'sipek', name: { cs: 'šípek', en: 'dog rose' }, group: 'shrub', fruitName: { cs: 'šípky', en: 'rose hips' } },
  { id: 'bez', name: { cs: 'bez černý', en: 'elder' }, group: 'shrub', fruitName: { cs: 'bezinky', en: 'elderberries' } },
]

export function requireTreeSpecies(id: string): TreeSpecies {
  const species = TREE_SPECIES.find((candidate) => candidate.id === id)
  if (!species) throw new Error(`Neznámý strom: ${id}`)
  return species
}

export function treePhotoUrl(speciesId: string, kind: TreePhotoKind): string {
  return `${import.meta.env.BASE_URL}photos/trees/${speciesId}-${kind}.jpg`
}

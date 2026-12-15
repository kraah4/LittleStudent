import { useState } from 'react'
import { TREE_GROUP_EMOJI, requireTreeSpecies, treePhotoUrl, type TreePhotoKind } from '../domain/trees'

interface TreePhotoProps {
  readonly speciesId: string
  readonly kind: TreePhotoKind
  readonly className?: string
}

/**
 * Skutečná fotka stromu, listu nebo plodu. U „pozoruji a poznávám“ musí dítě poznat
 * opravdový strom, ne kreslený symbol. Kdyby fotka chyběla (např. nedotažená cache),
 * ukáže se aspoň emoji skupiny, aby hra nezůstala s prázdnou kartou.
 */
export function TreePhoto({ speciesId, kind, className = '' }: TreePhotoProps) {
  const [hasFailed, setHasFailed] = useState(false)
  const species = requireTreeSpecies(speciesId)
  if (hasFailed) {
    return (
      <span className={`grid place-items-center rounded-2xl bg-[#EAF7E4] text-5xl ${className}`} aria-hidden="true">
        {TREE_GROUP_EMOJI[species.group]}
      </span>
    )
  }
  return (
    <img
      src={treePhotoUrl(speciesId, kind)}
      alt=""
      draggable={false}
      onError={() => setHasFailed(true)}
      className={`rounded-2xl bg-[#EAF7E4] object-cover ${className}`}
    />
  )
}

import { useCallback, useState } from 'react'
import { loadAppData, saveAppData, type StoredAppData } from '../storage/profileStore'

/** Stav dat aplikace s automatickým uložením po každé změně. */
export function useAppData(): readonly [StoredAppData, (update: (current: StoredAppData) => StoredAppData) => void] {
  const [appData, setAppData] = useState<StoredAppData>(() => loadAppData())

  const updateAppData = useCallback((update: (current: StoredAppData) => StoredAppData) => {
    setAppData((current) => {
      const next = update(current)
      saveAppData(next)
      return next
    })
  }, [])

  return [appData, updateAppData] as const
}

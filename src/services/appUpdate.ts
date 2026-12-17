import { registerSW } from 'virtual:pwa-register'

/**
 * Aktualizace z GitHub Pages bez přerušení dítěte.
 *
 * Proč ne výchozí „autoUpdate“: ten po stažení nové verze stránku hned znovu načte, takže by
 * dítě mohlo přijít o rozpracovanou sadu. Proto nová verze jen počká (registerType „prompt“)
 * a aplikace ji nasadí sama, až je dítě v nabídce (viz useAppUpdate v App).
 *
 * Proč pravidelná kontrola: prohlížeč hledá novou verzi hlavně při otevření stránky. Aplikace
 * spuštěná z plochy ale může běžet celý den, tak se ptáme i průběžně a při návratu do aplikace.
 */
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000

let pendingUpdate: (() => void) | undefined
const listeners = new Set<() => void>()

export function startAppUpdates(): void {
  const updateServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh() {
      pendingUpdate = () => void updateServiceWorker(true)
      for (const listener of listeners) listener()
    },
    onRegisteredSW(_scriptUrl, registration) {
      if (!registration) return
      const checkForUpdate = () => {
        // Offline by kontrola jen skončila chybou; zkusíme to při příští příležitosti.
        if (navigator.onLine) void registration.update()
      }
      window.setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL_MS)
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkForUpdate()
      })
    },
  })
}

export function isAppUpdateReady(): boolean {
  return pendingUpdate !== undefined
}

export function subscribeToAppUpdate(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Nasadí staženou verzi: service worker se přepne a stránka se znovu načte. */
export function applyAppUpdate(): void {
  pendingUpdate?.()
}

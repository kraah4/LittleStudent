import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Jednoduchá navigace mezi obrazovkami napojená na historii prohlížeče.
 * Hlavní důvod: tlačítko/gesto „zpět“ na Androidu a iOS má vrátit o obrazovku,
 * ne zavřít celou aplikaci. URL neměníme, takže na GitHub Pages není potřeba žádný routing.
 */
interface HistoryDepthState {
  readonly littleStudentDepth: number
}

function readDepth(state: unknown): number {
  if (typeof state === 'object' && state !== null && 'littleStudentDepth' in state) {
    const depth = (state as HistoryDepthState).littleStudentDepth
    if (typeof depth === 'number') return depth
  }
  return 0
}

export interface ScreenNavigation<TScreen> {
  readonly currentScreen: TScreen
  readonly navigateTo: (screen: TScreen) => void
  readonly replaceScreen: (screen: TScreen) => void
  readonly goBack: () => void
  /** Vrátí se o `steps` obrazovek najednou (např. z výsledků rovnou na výběr témat). */
  readonly goBackBy: (steps: number) => void
  readonly resetTo: (screen: TScreen) => void
}

export function useScreenNavigation<TScreen>(initialScreen: TScreen): ScreenNavigation<TScreen> {
  const [stack, setStack] = useState<readonly TScreen[]>([initialScreen])
  const stackRef = useRef<readonly TScreen[]>(stack)

  const commitStack = useCallback((nextStack: readonly TScreen[]) => {
    stackRef.current = nextStack
    setStack(nextStack)
  }, [])

  useEffect(() => {
    window.history.replaceState({ littleStudentDepth: 0 } satisfies HistoryDepthState, '')
    const handlePopState = (event: PopStateEvent): void => {
      const depth = readDepth(event.state)
      commitStack(stackRef.current.slice(0, Math.max(1, depth + 1)))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [commitStack])

  const navigateTo = useCallback(
    (screen: TScreen) => {
      const nextStack = [...stackRef.current, screen]
      window.history.pushState({ littleStudentDepth: nextStack.length - 1 } satisfies HistoryDepthState, '')
      commitStack(nextStack)
    },
    [commitStack],
  )

  const replaceScreen = useCallback(
    (screen: TScreen) => commitStack([...stackRef.current.slice(0, -1), screen]),
    [commitStack],
  )

  const goBackBy = useCallback((steps: number) => {
    const possibleSteps = Math.min(steps, stackRef.current.length - 1)
    if (possibleSteps > 0) window.history.go(-possibleSteps)
  }, [])

  const goBack = useCallback(() => goBackBy(1), [goBackBy])

  const resetTo = useCallback(
    (screen: TScreen) => {
      const depth = stackRef.current.length - 1
      if (depth > 0) window.history.go(-depth)
      commitStack([screen])
    },
    [commitStack],
  )

  return { currentScreen: stack[stack.length - 1] as TScreen, navigateTo, replaceScreen, goBack, goBackBy, resetTo }
}

import confetti from 'canvas-confetti'

const PARTY_COLORS = ['#7C5CFF', '#FF7A59', '#FFD84D', '#5FE3A1', '#5B8CFF', '#FF6FB5']

export function burstSmallConfetti(): void {
  void confetti({
    particleCount: 40,
    spread: 70,
    startVelocity: 35,
    origin: { y: 0.45 },
    colors: PARTY_COLORS,
    scalar: 0.9,
    disableForReducedMotion: true,
  })
}

export function burstStreakConfetti(): void {
  for (const originX of [0.15, 0.85]) {
    void confetti({
      particleCount: 60,
      angle: originX < 0.5 ? 60 : 120,
      spread: 60,
      origin: { x: originX, y: 0.7 },
      colors: PARTY_COLORS,
      disableForReducedMotion: true,
    })
  }
}

export function celebrateFinish(stars: number): void {
  if (stars === 0) return
  const durationMs = stars === 3 ? 1800 : 900
  const endAt = Date.now() + durationMs
  const frame = (): void => {
    void confetti({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0 }, colors: PARTY_COLORS, disableForReducedMotion: true })
    void confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors: PARTY_COLORS, disableForReducedMotion: true })
    if (Date.now() < endAt) requestAnimationFrame(frame)
  }
  frame()
}

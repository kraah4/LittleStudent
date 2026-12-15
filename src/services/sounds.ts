/**
 * Zvukové efekty syntetizované přes Web Audio API. Žádné zvukové soubory, takže nic
 * nestahujeme, funguje to offline a balíček aplikace zůstává malý.
 */
type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext }

let audioContext: AudioContext | undefined

function getAudioContext(): AudioContext | undefined {
  if (typeof window === 'undefined') return undefined
  if (!audioContext) {
    const AudioContextConstructor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext
    if (!AudioContextConstructor) return undefined
    audioContext = new AudioContextConstructor()
  }
  // iOS a Chrome pouští zvuk až po gestu uživatele; voláme to z obsluhy klepnutí.
  if (audioContext.state === 'suspended') void audioContext.resume()
  return audioContext
}

interface ToneNote {
  readonly frequencyHz: number
  readonly startOffsetSeconds: number
  readonly durationSeconds: number
  readonly waveform?: OscillatorType
  readonly volume?: number
}

function playNotes(notes: readonly ToneNote[]): void {
  const context = getAudioContext()
  if (!context) return
  const now = context.currentTime
  for (const note of notes) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = note.waveform ?? 'sine'
    oscillator.frequency.value = note.frequencyHz
    const start = now + note.startOffsetSeconds
    const end = start + note.durationSeconds
    const peakVolume = note.volume ?? 0.2
    // Krátký náběh a doznění: bez nich tóny lupou v reproduktoru.
    gain.gain.setValueAtTime(0.0001, start)
    gain.gain.exponentialRampToValueAtTime(peakVolume, start + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, end)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(end + 0.05)
  }
}

/** Odemkne zvuk na iOS: musí proběhnout v obsluze prvního klepnutí. */
export function unlockAudio(): void {
  getAudioContext()
}

export function playKeyTapSound(): void {
  playNotes([{ frequencyHz: 660, startOffsetSeconds: 0, durationSeconds: 0.05, waveform: 'triangle', volume: 0.06 }])
}

export function playCorrectSound(): void {
  playNotes([
    { frequencyHz: 784, startOffsetSeconds: 0, durationSeconds: 0.14, waveform: 'triangle' },
    { frequencyHz: 1047, startOffsetSeconds: 0.1, durationSeconds: 0.25, waveform: 'triangle' },
  ])
}

/** Záměrně jemný a ne „chybový“ bzučák – chyba nemá dítě vyděsit ani zahanbit. */
export function playTryAgainSound(): void {
  playNotes([
    { frequencyHz: 392, startOffsetSeconds: 0, durationSeconds: 0.16, waveform: 'sine', volume: 0.15 },
    { frequencyHz: 330, startOffsetSeconds: 0.12, durationSeconds: 0.22, waveform: 'sine', volume: 0.15 },
  ])
}

export function playStreakSound(): void {
  playNotes([523, 659, 784, 1047].map((frequencyHz, index) => ({
    frequencyHz,
    startOffsetSeconds: index * 0.08,
    durationSeconds: 0.18,
    waveform: 'triangle' as const,
  })))
}

export function playFinishFanfare(stars: number): void {
  const melody = stars >= 2 ? [523, 659, 784, 1047, 784, 1047] : [523, 659, 784]
  playNotes(melody.map((frequencyHz, index) => ({
    frequencyHz,
    startOffsetSeconds: index * 0.13,
    durationSeconds: index === melody.length - 1 ? 0.5 : 0.16,
    waveform: 'triangle' as const,
  })))
}

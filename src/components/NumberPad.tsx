import { useI18n } from '../i18n/I18nContext'

interface NumberPadProps {
  readonly onDigit: (digit: number) => void
  readonly onErase: () => void
  readonly onSubmit: () => void
  readonly disabled: boolean
  readonly canSubmit: boolean
}

const DIGIT_ROWS: readonly (readonly number[])[] = [
  [1, 2, 3],
  [4, 5, 6],
  [7, 8, 9],
]

// Každá číslice má svou barvu: klávesnice je veselejší a dítě si pozice rychleji zapamatuje.
const DIGIT_COLOR_CLASSES: readonly string[] = [
  'bg-white',
  'bg-[#EDE7FF]',
  'bg-[#FFE9E2]',
  'bg-[#FFF5CC]',
  'bg-[#DFF9EC]',
  'bg-[#E3ECFF]',
  'bg-[#FFE3F1]',
  'bg-[#EDE7FF]',
  'bg-[#FFE9E2]',
  'bg-[#FFF5CC]',
]

const KEY_BASE_CLASS =
  'key-shadow grid place-items-center rounded-2xl font-extrabold transition-[transform,box-shadow,opacity] duration-75 ' +
  'h-[clamp(3.25rem,9dvh,5rem)] landscape-short:h-[clamp(2.6rem,17dvh,4rem)] disabled:opacity-40'

export function NumberPad({ onDigit, onErase, onSubmit, disabled, canSubmit }: NumberPadProps) {
  const { messages } = useI18n()
  const renderDigitKey = (digit: number) => (
    <button
      key={digit}
      type="button"
      className={`${KEY_BASE_CLASS} text-[clamp(1.75rem,5dvh,2.5rem)] ${DIGIT_COLOR_CLASSES[digit] ?? 'bg-white'}`}
      onClick={() => onDigit(digit)}
      disabled={disabled}
      aria-label={messages.exercise.digit(digit)}
    >
      {digit}
    </button>
  )

  return (
    <div className="grid w-full grid-cols-3 gap-3 landscape-short:gap-2" role="group" aria-label={messages.exercise.keypad}>
      {DIGIT_ROWS.flat().map(renderDigitKey)}
      <button
        type="button"
        className={`${KEY_BASE_CLASS} bg-white text-3xl`}
        onClick={onErase}
        disabled={disabled}
        aria-label={messages.exercise.erase}
      >
        <span aria-hidden="true">⌫</span>
      </button>
      {renderDigitKey(0)}
      {/* Odpověď se kontroluje sama, jakmile má tolik číslic jako výsledek. Fajfka zůstává pro kratší
          (špatnou) odpověď, např. 9 u příkladu 19 − 7 = 12 – jinak by dítě na mobilu nemělo jak pokračovat. */}
      <button
        type="button"
        className={`${KEY_BASE_CLASS} bg-mint text-4xl text-white`}
        onClick={onSubmit}
        disabled={disabled || !canSubmit}
        aria-label={messages.exercise.confirm}
      >
        <span aria-hidden="true">✓</span>
      </button>
    </div>
  )
}

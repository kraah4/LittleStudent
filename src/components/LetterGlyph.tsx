import { isScriptForm, letterInForm } from '../domain/letters'
import type { LetterForm } from '../domain/types'

interface LetterGlyphProps {
  readonly letter: string
  readonly form: LetterForm
  readonly className?: string
}

/** Písmeno v jednom ze čtyř tvarů. Psací tvar kreslí font se školním psacím písmem. */
export function LetterGlyph({ letter, form, className = '' }: LetterGlyphProps) {
  return (
    <span className={`${isScriptForm(form) ? 'font-script font-normal' : 'font-sans font-extrabold'} leading-none ${className}`}>
      {letterInForm(letter, form)}
    </span>
  )
}

import type { ButtonHTMLAttributes } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly label: string
  readonly icon: string
}

/** Kulaté tlačítko s ikonou; `label` slouží čtečkám obrazovky i jako tooltip. */
export function IconButton({ label, icon, className = '', ...buttonProps }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`card-shadow grid size-12 shrink-0 place-items-center rounded-full bg-white text-2xl transition-transform active:scale-90 ${className}`}
      {...buttonProps}
    >
      <span aria-hidden="true">{icon}</span>
    </button>
  )
}

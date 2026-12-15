interface ToggleSwitchProps {
  readonly label: string
  readonly description?: string
  readonly icon: string
  readonly checked: boolean
  readonly onChange: (checked: boolean) => void
}

export function ToggleSwitch({ label, description, icon, checked, onChange }: ToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center gap-4 rounded-2xl bg-cream px-4 py-3 text-left"
    >
      <span className="text-3xl" aria-hidden="true">{icon}</span>
      <span className="flex-1">
        <span className="block text-lg font-bold">{label}</span>
        {description && <span className="block text-sm text-ink/60">{description}</span>}
      </span>
      <span
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${checked ? 'bg-mint' : 'bg-ink/20'}`}
        aria-hidden="true"
      >
        <span
          className={`absolute top-1 size-6 rounded-full bg-white shadow transition-all ${checked ? 'left-7' : 'left-1'}`}
        />
      </span>
    </button>
  )
}

import type { ReactNode } from 'react'

interface ScreenLayoutProps {
  readonly header?: ReactNode
  readonly children: ReactNode
  /** Obrazovka cvičení potřebuje přesně výšku displeje bez posouvání. */
  readonly fillViewport?: boolean
}

export function ScreenLayout({ header, children, fillViewport = false }: ScreenLayoutProps) {
  return (
    <div className={`safe-area-padding mx-auto flex w-full max-w-3xl flex-col ${fillViewport ? 'h-dvh' : 'min-h-dvh'}`}>
      {header && <header className="flex shrink-0 items-center gap-3 pb-3">{header}</header>}
      <main className={`flex flex-1 flex-col ${fillViewport ? 'min-h-0' : ''}`}>{children}</main>
    </div>
  )
}

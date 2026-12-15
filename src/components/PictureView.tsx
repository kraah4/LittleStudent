import type { Picture } from '../domain/types'
import { Illustration } from './Illustrations'

interface PictureViewProps {
  readonly picture: Picture
  /** Velikost v rem – obrázek se přizpůsobí kartě, ve které je. */
  readonly sizeRem: number
}

const DOT_COLORS = ['#7C5CFF', '#FF7A59', '#5FE3A1', '#5B8CFF', '#FF6FB5']
const DOTS_PER_GROUP = 5

export function PictureView({ picture, sizeRem }: PictureViewProps) {
  const size = `${sizeRem}rem`
  switch (picture.kind) {
    case 'emoji': {
      // Dvojice emoji (např. „les“ = dva stromy) se zmenší, aby se vešla do stejného místa.
      const glyphCount = [...new Intl.Segmenter().segment(picture.emoji)].length
      return (
        <span
          className="grid place-items-center leading-none"
          style={{ width: size, height: size, fontSize: `${(sizeRem * 0.8) / Math.max(1, glyphCount * 0.75)}rem` }}
          aria-hidden="true"
        >
          {picture.emoji}
        </span>
      )
    }
    case 'color':
      return (
        <svg viewBox="0 0 64 64" style={{ width: size, height: size }} aria-hidden="true">
          <path
            d="M32 6 C44 6 52 12 56 22 C60 32 58 44 50 52 C42 60 28 60 18 54 C8 48 4 36 8 24 C12 12 20 6 32 6 Z"
            fill={picture.color}
          />
          <ellipse cx="24" cy="22" rx="8" ry="5" fill="#FFFFFF" opacity="0.3" />
        </svg>
      )
    case 'illustration':
      return (
        <span className="grid place-items-center [&>svg]:size-full" style={{ width: size, height: size }}>
          <Illustration illustrationId={picture.illustrationId} />
        </span>
      )
    case 'number':
      return (
        // Šířka jen minimální (ne pevná): řada deseti teček je širší než samotná číslice a nesmí se zalomit.
        <span className="flex flex-col items-center justify-center gap-1" style={{ minWidth: size, height: size }} aria-hidden="true">
          <span className="leading-none font-extrabold text-violet-brand" style={{ fontSize: `${sizeRem * 0.5}rem` }}>
            {picture.value}
          </span>
          {/* Tečky po pěticích (7 = ••••• ••), jako na prstech jedné ruky – počet se pozná
              bez počítání po jedné. Vždy na jednom řádku, aby šly pětice porovnat. */}
          <span className="flex justify-center gap-1.5">
            {Array.from({ length: Math.ceil(picture.value / DOTS_PER_GROUP) }, (_, groupIndex) => (
              <span key={groupIndex} className="flex gap-0.5">
                {Array.from({ length: Math.min(DOTS_PER_GROUP, picture.value - groupIndex * DOTS_PER_GROUP) }, (_, dotIndex) => (
                  <span
                    key={dotIndex}
                    className="rounded-full"
                    style={{
                      width: `${sizeRem * 0.1}rem`,
                      height: `${sizeRem * 0.1}rem`,
                      backgroundColor: DOT_COLORS[(groupIndex * DOTS_PER_GROUP + dotIndex) % DOT_COLORS.length],
                    }}
                  />
                ))}
              </span>
            ))}
          </span>
        </span>
      )
  }
}

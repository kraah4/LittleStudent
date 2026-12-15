import type { IllustrationId } from '../domain/types'

/**
 * Vlastní obrázky pro slovíčka, která v emoji chybí (stůl, guma, penál…).
 * Jednoduché ploché SVG ve stylu aplikace – vypadají stejně na všech zařízeních.
 */
const ILLUSTRATIONS: Record<IllustrationId, () => React.JSX.Element> = {
  radish: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 22 C26 10 20 8 16 6 M32 22 C32 10 34 6 36 3 M32 22 C38 12 44 10 49 9" stroke="#3FAE5A" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="36" r="15" fill="#E8365D" />
      <circle cx="26" cy="31" r="4" fill="#FF8FA6" />
      <path d="M32 50 Q32 57 30 62" stroke="#F3E3D3" strokeWidth="3" fill="none" strokeLinecap="round" />
    </svg>
  ),
  kohlrabi: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Kedluben: kulatý ztlustlý stonek, ze kterého rostou řapíky listů. */}
      <path d="M24 30 Q14 16 8 12 M32 26 Q32 12 30 5 M40 30 Q50 16 56 12" stroke="#7BC67E" strokeWidth="4" fill="none" strokeLinecap="round" />
      <ellipse cx="9" cy="11" rx="6" ry="4" fill="#4CAF50" transform="rotate(-30 9 11)" />
      <ellipse cx="30" cy="5" rx="4" ry="6" fill="#4CAF50" />
      <ellipse cx="55" cy="11" rx="6" ry="4" fill="#4CAF50" transform="rotate(30 55 11)" />
      <circle cx="32" cy="42" r="17" fill="#C5E8A5" />
      <path d="M20 38 Q24 36 26 40 M38 40 Q41 35 45 38 M28 50 Q32 47 36 50" stroke="#8CC46A" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M32 59 L32 63" stroke="#B9A27E" strokeWidth="3" strokeLinecap="round" />
    </svg>
  ),
  table: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="20" width="52" height="8" rx="3" fill="#C07A3E" />
      <rect x="6" y="20" width="52" height="3" rx="1.5" fill="#D9955A" />
      <rect x="11" y="28" width="6" height="26" rx="2" fill="#A0622E" />
      <rect x="47" y="28" width="6" height="26" rx="2" fill="#A0622E" />
    </svg>
  ),
  rubber: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(-20 32 32)">
        <rect x="10" y="22" width="44" height="20" rx="5" fill="#FF8FB0" />
        <rect x="34" y="22" width="20" height="20" rx="5" fill="#5B8CFF" />
        <rect x="34" y="22" width="6" height="20" fill="#5B8CFF" />
        <rect x="10" y="22" width="44" height="5" rx="2.5" fill="#FFFFFF" opacity="0.35" />
      </g>
    </svg>
  ),
  'pencil-case': () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="22" width="52" height="26" rx="12" fill="#7C5CFF" />
      <path d="M12 30 H52" stroke="#FFD84D" strokeWidth="3" strokeLinecap="round" strokeDasharray="4 3" />
      <circle cx="52" cy="30" r="4" fill="#FFD84D" />
      <rect x="18" y="12" width="5" height="14" rx="1.5" fill="#FF7A59" />
      <rect x="27" y="9" width="5" height="17" rx="1.5" fill="#5FE3A1" />
      <rect x="36" y="13" width="5" height="13" rx="1.5" fill="#5B8CFF" />
    </svg>
  ),
  plum: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M33 14 C33 10 35 7 38 6" stroke="#6B4423" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M34 12 C40 6 48 8 50 12 C44 14 39 14 34 12 Z" fill="#4CAF50" />
      <ellipse cx="32" cy="38" rx="19" ry="22" fill="#6B3FA0" />
      <path d="M32 17 C27 26 27 50 32 59" stroke="#4E2A7F" strokeWidth="2" fill="none" />
      <ellipse cx="24" cy="30" rx="5" ry="8" fill="#FFFFFF" opacity="0.25" />
    </svg>
  ),
  forward: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Postavička otočená doprava; směr pohybu ukazuje šipka a „čárky pohybu“. */}
      <circle cx="30" cy="14" r="7" fill="#FFCB8E" />
      <circle cx="33" cy="13" r="1.3" fill="#2D2A4A" />
      <rect x="24" y="22" width="12" height="18" rx="5" fill="#7C5CFF" />
      <path d="M27 40 L23 54 M33 40 L37 54" stroke="#2D2A4A" strokeWidth="4" strokeLinecap="round" />
      <path d="M25 26 L19 34 M35 26 L41 33" stroke="#FFCB8E" strokeWidth="4" strokeLinecap="round" />
      <path d="M44 30 H58 M52 24 L58 30 L52 36" stroke="#5FE3A1" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 24 H16 M6 32 H14 M8 40 H16" stroke="#2D2A4A" strokeOpacity="0.25" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  back: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Postavička otočená doprava; směr pohybu ukazuje šipka a „čárky pohybu“. */}
      <circle cx="38" cy="14" r="7" fill="#FFCB8E" />
      <circle cx="41" cy="13" r="1.3" fill="#2D2A4A" />
      <rect x="32" y="22" width="12" height="18" rx="5" fill="#7C5CFF" />
      <path d="M35 40 L31 54 M41 40 L45 54" stroke="#2D2A4A" strokeWidth="4" strokeLinecap="round" />
      <path d="M33 26 L27 33 M43 26 L49 34" stroke="#FFCB8E" strokeWidth="4" strokeLinecap="round" />
      <path d="M22 30 H6 M12 24 L6 30 L12 36" stroke="#FF7A59" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M50 22 H58 M52 30 H60 M50 38 H58" stroke="#2D2A4A" strokeOpacity="0.25" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  ),
  buttons: () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {[
        { cx: 22, cy: 20, fill: '#FF7A59' },
        { cx: 42, cy: 26, fill: '#5B8CFF' },
        { cx: 28, cy: 44, fill: '#FFD84D' },
      ].map((button) => (
        <g key={`${button.cx}-${button.cy}`}>
          <circle cx={button.cx} cy={button.cy} r="11" fill={button.fill} />
          <circle cx={button.cx} cy={button.cy} r="7" fill="none" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="1.5" />
          {[-2.5, 2.5].flatMap((dx) =>
            [-2.5, 2.5].map((dy) => (
              <circle key={`${dx}-${dy}`} cx={button.cx + dx} cy={button.cy + dy} r="1.4" fill="#2D2A4A" opacity="0.6" />
            )),
          )}
        </g>
      ))}
    </svg>
  ),
}

export function Illustration({ illustrationId }: { readonly illustrationId: IllustrationId }) {
  const Render = ILLUSTRATIONS[illustrationId]
  return <Render />
}

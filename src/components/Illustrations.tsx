import type { IllustrationId } from '../domain/types'

/**
 * Obrázky částí těla (křídla, tesáky, drápy, ploutve): celé zvíře je tlumené a barevně svítí jen
 * učená část. Dítě jinak pojmenuje zvíře (žralok, netopýr) místo části, kterou se má naučit.
 */
const MUTED = '#CBC5DC'
const MUTED_DARK = '#A9A2C2'
const OUTLINE = '#2D2A4A'
const GLOW = { filter: 'drop-shadow(0 0 1.6px #FFC83D) drop-shadow(0 0 1.6px #FFC83D)' } as const

const BAT_WING_PATH = 'M26 27 Q15 13 3 17 Q9 23 6 32 Q11 29 14 36 Q19 32 22 40 L26 40 Z'

const CAT_CLAWS = [
  { x: 31, d: -1 },
  { x: 38, d: -1 },
  { x: 46, d: 1 },
  { x: 53, d: 1 },
] as const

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
  'bat-wings': () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Křídla jsou největší tvar obrázku; tělo je malé a šedé, aby se dítě dívalo na křídla. */}
      <g style={GLOW} fill="#7C5CFF" stroke="#4E2FC0" strokeWidth="1.2" strokeLinejoin="round">
        <path d={BAT_WING_PATH} />
        <g transform="translate(64 0) scale(-1 1)">
          <path d={BAT_WING_PATH} />
        </g>
      </g>
      {/* Jedno vejčité tělíčko s ušima místo hlavy na trupu: rozdělené tvary děti četly jako panáčka. */}
      <path d="M25 27 L23 15 L31 23 Z M39 27 L41 15 L33 23 Z" fill={MUTED_DARK} />
      <ellipse cx="32" cy="34" rx="9.5" ry="11.5" fill={MUTED} />
      <ellipse cx="32" cy="39" rx="5" ry="5" fill="#DDD8EA" />
      <circle cx="28.5" cy="30" r="2.3" fill={OUTLINE} />
      <circle cx="35.5" cy="30" r="2.3" fill={OUTLINE} />
      <circle cx="29.2" cy="29.3" r="0.8" fill="#FFFFFF" />
      <circle cx="36.2" cy="29.3" r="0.8" fill="#FFFFFF" />
      <path d="M29.5 34 Q32 36 34.5 34" stroke={OUTLINE} strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M29 45 V48 M35 45 V48" stroke={MUTED_DARK} strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  'dog-fangs': () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Tlama je velká a zvíře přátelské, ať tesáky působí jako zuby, ne jako hrozba. */}
      <ellipse cx="11" cy="26" rx="7" ry="13" fill={MUTED_DARK} transform="rotate(12 11 26)" />
      <ellipse cx="53" cy="26" rx="7" ry="13" fill={MUTED_DARK} transform="rotate(-12 53 26)" />
      <ellipse cx="32" cy="30" rx="20" ry="19" fill={MUTED} />
      <circle cx="24" cy="21" r="3" fill={OUTLINE} />
      <circle cx="40" cy="21" r="3" fill={OUTLINE} />
      <circle cx="25" cy="20" r="1" fill="#FFFFFF" />
      <circle cx="41" cy="20" r="1" fill="#FFFFFF" />
      <path d="M17 34 Q32 40 47 34 Q47 57 32 58 Q17 57 17 34 Z" fill="#8E85A8" />
      <ellipse cx="32" cy="54" rx="7" ry="3.5" fill="#D9A5BC" />
      <ellipse cx="32" cy="29" rx="5" ry="3.5" fill={OUTLINE} />
      <g style={GLOW} fill="#FFFFFF" stroke={OUTLINE} strokeWidth="1.8" strokeLinejoin="round">
        <path d="M20 36 L30 38 L25 51 Z" />
        <path d="M34 38 L44 36 L39 51 Z" />
      </g>
    </svg>
  ),
  'cat-claws': () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Kočičí hlava v rohu říká „kočka“, ale hlavní je tlapka. Drápy jsou zahnuté do háčků:
          rovné špičky vedle sebe děti četly jako korunu. */}
      <path d="M38 64 L36 40 H54 L56 64 Z" fill={MUTED_DARK} />
      <path d="M40 52 H52 M40 58 H53" stroke={MUTED} strokeWidth="2.5" strokeLinecap="round" />
      <ellipse cx="42" cy="33" rx="15" ry="12" fill={MUTED} />
      {CAT_CLAWS.map((c) => (
        <circle key={c.x} cx={c.x} cy="23" r="5.5" fill={MUTED} />
      ))}
      <path d="M36 37 Q42 31 48 37 Q48 42 42 42 Q36 42 36 37 Z" fill="#D9A5BC" />
      <g style={GLOW} fill="#FFF6DD" stroke={OUTLINE} strokeWidth="1.4" strokeLinejoin="round">
        {CAT_CLAWS.map((c) => (
          <path
            key={c.x}
            d={`M${c.x - 2.5 * c.d} 20 Q${c.x - c.d} 7 ${c.x + 6 * c.d} 9 Q${c.x + 1.5 * c.d} 12 ${c.x + 2.5 * c.d} 20 Z`}
          />
        ))}
      </g>
      <path d="M5 41 L7 29 L14 36 Z M27 41 L25 29 L18 36 Z" fill={MUTED_DARK} />
      <circle cx="16" cy="46" r="12" fill={MUTED_DARK} />
      <circle cx="12" cy="44" r="1.8" fill={OUTLINE} />
      <circle cx="20" cy="44" r="1.8" fill={OUTLINE} />
      {/* Světlejší čenich s nosem a tlamičkou „w“: bez nich hlava působila jako maska. */}
      <ellipse cx="16" cy="50.5" rx="6" ry="4" fill="#DDD8EA" />
      <path d="M13.6 47.6 H18.4 L16 50.2 Z" fill="#E58BB0" stroke={OUTLINE} strokeWidth="0.6" strokeLinejoin="round" />
      <path d="M16 50.2 V51.6 M16 51.6 Q14.4 53.6 12.8 52.2 M16 51.6 Q17.6 53.6 19.2 52.2" stroke={OUTLINE} strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M2 47 H10 M2 51 L10 49 M30 47 H22 M30 51 L22 49" stroke={OUTLINE} strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  ),
  'fish-fins': () => (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      {/* Kulatá zlatá rybka s velkým okem: nesmí připomínat žraloka, ploutve jsou jediná barevná část. */}
      <g style={GLOW} fill="#FF8A1F" stroke="#C45A00" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M46 34 L61 18 Q56 34 61 50 Z" />
        <path d="M17 21 Q28 4 41 22 Z" />
        <path d="M22 48 Q29 60 39 47 Z" />
      </g>
      <ellipse cx="30" cy="35" rx="19" ry="16" fill={MUTED} />
      <path d="M32 24 Q38 28 32 34 M38 30 Q44 35 38 40 M28 38 Q34 42 28 47" stroke={MUTED_DARK} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="30" r="6" fill="#FFFFFF" stroke={OUTLINE} strokeWidth="1.2" />
      <circle cx="19" cy="30" r="3" fill={OUTLINE} />
      <path d="M12 38 Q15 41 18 38" stroke={OUTLINE} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <g style={GLOW} fill="#FF8A1F" stroke="#C45A00" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M30 37 Q40 38 42 46 Q32 48 28 41 Z" />
      </g>
    </svg>
  ),
}

export function Illustration({ illustrationId }: { readonly illustrationId: IllustrationId }) {
  const Render = ILLUSTRATIONS[illustrationId]
  return <Render />
}

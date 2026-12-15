import type { JSX } from 'react'
import type { SafetyPictureId } from '../domain/types'

interface SafetyPictureProps {
  readonly pictureId: SafetyPictureId
  readonly className?: string
}

const GLOW = { filter: 'drop-shadow(0 0 3px #FFC83D) drop-shadow(0 0 3px #FFC83D)' }

/** Postavička chodce (výška cca 34 jednotek), společná pro značky i semafory, ať vypadají jednotně. */
function Walker({ x, y, s = 1, color, walking = true }: { x: number; y: number; s?: number; color: string; walking?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={color} fill={color} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="0" cy="-13" r="4.5" stroke="none" />
      <path d="M0 -7 L0 6" strokeWidth="5" fill="none" />
      {walking ? (
        <>
          <path d="M-7 3 L0 -5 L7 0" strokeWidth="3" fill="none" />
          <path d="M0 6 L-6 17 M0 6 L7 17" strokeWidth="3.5" fill="none" />
        </>
      ) : (
        <>
          <path d="M-6 4 L-5 -4 M6 4 L5 -4" strokeWidth="3" fill="none" />
          <path d="M-2 6 L-3 17 M2 6 L3 17" strokeWidth="4" fill="none" />
        </>
      )}
    </g>
  )
}

/** Dítě v pohledu shora na ulici: barevná ramena a hlava. Kontrastní barva, aby bylo na šedé vozovce vidět. */
function ChildTop({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="0" cy="3" rx="8" ry="5" fill="#FF8A1F" stroke="#FFFFFF" strokeWidth="1.2" />
      <circle cx="0" cy="-2" r="5.5" fill="#F4C79A" stroke="#FFFFFF" strokeWidth="1.2" />
      <path d="M-5.5 -2 A5.5 5.5 0 0 1 5.5 -2 Z" fill="#6B4226" />
    </g>
  )
}

function CarTop({ x, y, color, flip = false }: { x: number; y: number; color: string; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`}>
      <rect x="-14" y="-7" width="28" height="14" rx="4" fill={color} stroke="#2B2B33" strokeWidth="1" />
      <rect x="-4" y="-5" width="10" height="10" rx="2" fill="#BFE3F5" />
      <rect x="11" y="-5" width="3" height="3" fill="#FFE066" />
      <rect x="11" y="2" width="3" height="3" fill="#FFE066" />
    </g>
  )
}

const ROAD = '#7C8794'
const WALK = '#E8E2D4'

function PedestrianLight({ green }: { green: boolean }) {
  return (
    <>
      <rect x="46" y="86" width="8" height="12" fill="#555B66" />
      <rect x="28" y="3" width="44" height="42" rx="8" fill="#2B2B33" />
      <rect x="28" y="49" width="44" height="42" rx="8" fill="#2B2B33" />
      <g style={green ? undefined : GLOW}>
        <circle cx="50" cy="24" r="17" fill={green ? '#4A2A2E' : '#E8362D'} />
        <Walker x={50} y={24} s={0.7} color={green ? '#6A4A4E' : '#FFFFFF'} walking={false} />
      </g>
      <g style={green ? GLOW : undefined}>
        <circle cx="50" cy="70" r="17" fill={green ? '#2E9E4F' : '#1F3A2A'} />
        <Walker x={50} y={70} s={0.7} color={green ? '#FFFFFF' : '#3F5A4A'} />
      </g>
    </>
  )
}

function CarLight({ lit }: { lit: 'red' | 'green' }) {
  return (
    <>
      <rect x="45" y="88" width="10" height="10" fill="#555B66" />
      <rect x="30" y="4" width="40" height="86" rx="10" fill="#2B2B33" />
      <g style={lit === 'red' ? GLOW : undefined}>
        <circle cx="50" cy="23" r="11" fill={lit === 'red' ? '#FF3B30' : '#4A2A2E'} />
      </g>
      <circle cx="50" cy="47" r="11" fill="#4A4025" />
      <g style={lit === 'green' ? GLOW : undefined}>
        <circle cx="50" cy="71" r="11" fill={lit === 'green' ? '#2EE06A' : '#1F3A2A'} />
      </g>
    </>
  )
}

/** Hlava dítěte zepředu; pupily se posouvají, aby bylo vidět, kam se dítě dívá. */
function Face({ cy, dx = 0, dy = 0, closed = false }: { cy: number; dx?: number; dy?: number; closed?: boolean }) {
  return (
    <g>
      <circle cx="50" cy={cy} r="20" fill="#F4C79A" />
      <path d={`M30 ${cy - 4} A20 20 0 0 1 70 ${cy - 4} Q50 ${cy - 14} 30 ${cy - 4} Z`} fill="#6B4226" />
      {closed ? (
        <>
          <path d={`M37 ${cy + 1} Q42 ${cy + 5} 47 ${cy + 1} M53 ${cy + 1} Q58 ${cy + 5} 63 ${cy + 1}`} stroke="#3A2A1A" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx="42" cy={cy + 1} rx="5" ry="5.5" fill="#FFFFFF" />
          <ellipse cx="58" cy={cy + 1} rx="5" ry="5.5" fill="#FFFFFF" />
          <circle cx={42 + dx} cy={cy + 1 + dy} r="2.6" fill="#2B2B33" />
          <circle cx={58 + dx} cy={cy + 1 + dy} r="2.6" fill="#2B2B33" />
        </>
      )}
      <path d={`M43 ${cy + 11} Q50 ${cy + 16} 57 ${cy + 11}`} stroke="#B5523B" strokeWidth="2" fill="none" strokeLinecap="round" />
    </g>
  )
}

/** Šipka s volitelným číslem; číslo je v kolečku pod ní, aby bylo čitelné i na malé kartě. */
function Arrow({ cx, cy, dir, num }: { cx: number; cy: number; dir: 'left' | 'right' | 'up'; num?: number }) {
  const rot = dir === 'right' ? 0 : dir === 'left' ? 180 : -90
  return (
    <g>
      <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
        <path d="M-13 -4 H3 V-10 L14 0 L3 10 V4 H-13 Z" fill="#E8365D" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
      </g>
      {num !== undefined && (
        <g>
          <circle cx={cx} cy={cy + 16} r="6.5" fill="#2B4FB5" />
          <text x={cx} y={cy + 20} textAnchor="middle" fontSize="10" fontWeight="700" fill="#FFFFFF" fontFamily="sans-serif">
            {num}
          </text>
        </g>
      )}
    </g>
  )
}

/**
 * Dítě v noci v tmavém oblečení; jediný rozdíl mezi obrázky je reflexní pásek,
 * aby si dítě všimlo právě viditelnosti, ne jiné postavy nebo pozadí.
 */
function NightChild({ reflective }: { reflective: boolean }) {
  return (
    <>
      <rect width="100" height="100" fill="#14214F" />
      <circle cx="82" cy="14" r="6" fill="#FFF3B0" />
      {[[14, 12], [30, 22], [66, 8], [90, 40]].map(([sx, sy]) => (
        <circle key={`${sx}-${sy}`} cx={sx} cy={sy} r="1.4" fill="#FFFFFF" />
      ))}
      <rect y="90" width="100" height="10" fill="#0C1536" />
      <circle cx="50" cy="26" r="10" fill="#2B3566" />
      <path d="M40 24 A10 10 0 0 1 60 24 Z" fill="#10163A" />
      <rect x="38" y="37" width="24" height="34" rx="8" fill="#1D2756" />
      <path d="M33 42 L27 68" stroke="#1D2756" strokeWidth="8" strokeLinecap="round" />
      <path d="M67 42 L73 68" stroke="#1D2756" strokeWidth="8" strokeLinecap="round" />
      <path d="M44 70 L43 90 M56 70 L57 90" stroke="#18204A" strokeWidth="9" strokeLinecap="round" />
      {reflective && (
        <>
          <g style={GLOW}>
            <rect x="21" y="52" width="13" height="8" rx="2" transform="rotate(-12 27 56)" fill="#F2FF4A" />
            <path d="M38 52 L62 52" stroke="#F2FF4A" strokeWidth="3" />
          </g>
          <path d="M12 46 L18 50 M12 66 L18 62 M27 40 L28 46 M10 56 H16" stroke="#F2FF4A" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </>
  )
}

const PICTURES:Readonly<Record<SafetyPictureId, () => JSX.Element>> = {
  'light-pedestrian-green': () => <PedestrianLight green />,
  'light-pedestrian-red': () => <PedestrianLight green={false} />,
  'light-car-green': () => <CarLight lit="green" />,
  'light-car-red': () => <CarLight lit="red" />,

  // IP6 Přechod pro chodce
  'sign-crossing': () => (
    <>
      <rect x="6" y="6" width="88" height="88" rx="9" fill="#1F5FBF" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M50 16 L86 82 H14 Z" fill="#FFFFFF" strokeLinejoin="round" stroke="#FFFFFF" strokeWidth="4" />
      <Walker x={50} y={50} s={1.05} color="#1B1B1B" />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="25" y={69 + i * 3.4} width="50" height="1.9" fill="#1B1B1B" />
      ))}
    </>
  ),

  // A12b Pozor, děti
  'sign-children': () => (
    <>
      <path d="M50 8 L93 86 H7 Z" fill="#FFFFFF" stroke="#E01F1F" strokeWidth="9" strokeLinejoin="round" />
      <Walker x={39} y={60} s={0.85} color="#1B1B1B" />
      <Walker x={61} y={64} s={0.65} color="#1B1B1B" />
    </>
  ),

  // B30 Zákaz vstupu chodců
  'sign-no-pedestrians': () => (
    <>
      <circle cx="50" cy="50" r="42" fill="#FFFFFF" stroke="#E01F1F" strokeWidth="10" />
      <Walker x={50} y={51} s={1.2} color="#1B1B1B" />
    </>
  ),

  // C9a Stezka pro chodce
  'sign-footpath': () => (
    <>
      <circle cx="50" cy="50" r="44" fill="#1F5FBF" stroke="#FFFFFF" strokeWidth="3" />
      <Walker x={43} y={51} s={1.1} color="#FFFFFF" />
      <Walker x={65} y={58} s={0.75} color="#FFFFFF" />
    </>
  ),

  'scene-crossing': () => (
    <>
      <rect width="100" height="100" fill={WALK} />
      <rect y="24" width="100" height="52" fill={ROAD} />
      <path d="M0 50 H100" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 6" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="32" y={27 + i * 8.5} width="36" height="5" fill="#FFFFFF" />
      ))}
      <CarTop x={14} y={37} color="#4F7CD6" />
      <ChildTop x={50} y={51} s={1.1} />
    </>
  ),

  'scene-between-cars': () => (
    <>
      <rect width="100" height="100" fill={WALK} />
      <rect y="12" width="100" height="62" fill={ROAD} />
      <path d="M0 36 H100" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 6" />
      <CarTop x={22} y={64} color="#E8B02D" />
      <CarTop x={78} y={64} color="#2E9E4F" flip />
      <CarTop x={88} y={24} color="#D64545" flip />
      <ChildTop x={50} y={72} s={1.2} />
    </>
  ),

  'scene-bend': () => (
    <>
      <rect width="100" height="100" fill={WALK} />
      <path d="M104 72 H34 Q20 72 20 56 V-4" fill="none" stroke={ROAD} strokeWidth="28" />
      {/* Dům na vnitřní straně zatáčky: zakrývá výhled, proto z místa přecházení není vidět auto. */}
      <rect x="40" y="6" width="54" height="42" rx="3" fill="#C9794A" />
      <rect x="40" y="6" width="54" height="10" rx="3" fill="#9E4B2E" />
      <CarTop x={20} y={14} color="#D64545" />
      <ChildTop x={62} y={72} s={1.1} />
    </>
  ),

  'scene-sidewalk': () => (
    <>
      <rect width="100" height="100" fill={WALK} />
      <rect y="52" width="100" height="48" fill={ROAD} />
      <rect y="49" width="100" height="4" fill="#B8B0A0" />
      <path d="M0 80 H100" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 6" />
      <CarTop x={30} y={66} color="#4F7CD6" />
      <ChildTop x={52} y={28} s={1.3} />
    </>
  ),

  'scene-road-edge': () => (
    <>
      <rect width="100" height="100" fill={WALK} />
      <rect y="40" width="100" height="60" fill={ROAD} />
      <rect y="37" width="100" height="4" fill="#B8B0A0" />
      <path d="M0 76 H100" stroke="#FFFFFF" strokeWidth="2" strokeDasharray="8 6" />
      <CarTop x={82} y={56} color="#D64545" flip />
      <ChildTop x={40} y={54} s={1.3} />
    </>
  ),

  'look-left-right-left': () => (
    <>
      <rect width="100" height="100" fill="#EAF3FF" />
      <Face cy={72} />
      <Arrow cx={20} cy={18} dir="left" num={1} />
      <Arrow cx={50} cy={18} dir="right" num={2} />
      <Arrow cx={80} cy={18} dir="left" num={3} />
    </>
  ),

  'look-right-only': () => (
    <>
      <rect width="100" height="100" fill="#EAF3FF" />
      <Face cy={54} dx={2.5} />
      <Arrow cx={52} cy={16} dir="right" />
      <Arrow cx={82} cy={54} dir="right" />
    </>
  ),

  'look-straight': () => (
    <>
      <rect width="100" height="100" fill="#EAF3FF" />
      <Face cy={66} />
      <Arrow cx={50} cy={22} dir="up" />
    </>
  ),

  'look-phone': () => (
    <>
      <rect width="100" height="100" fill="#EAF3FF" />
      <Face cy={38} dy={3.5} />
      <rect x="32" y="66" width="36" height="30" rx="5" fill="#2B2B33" />
      <rect x="35" y="69" width="30" height="24" rx="2" fill="#6EC6FF" />
      <circle cx="50" cy="81" r="5" fill="#FFFFFF" opacity="0.7" />
      <path d="M22 62 Q18 80 32 86 M78 62 Q82 80 68 86" stroke="#F4C79A" strokeWidth="6" fill="none" strokeLinecap="round" />
    </>
  ),

  'reflective-band': () => <NightChild reflective />,
  'night-dark-clothes': () => <NightChild reflective={false} />,
}

/** Obrázek k tématu „Jsem chodec“. Význam nese text na obrazovce, proto je svg pro čtečky skryté. */
export function SafetyPicture({ pictureId, className }: SafetyPictureProps) {
  const Picture = PICTURES[pictureId]
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <Picture />
    </svg>
  )
}

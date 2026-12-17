import type { Picture, VocabularyTopic, VocabularyWord } from './types'

const emoji = (value: string): Picture => ({ kind: 'emoji', emoji: value })

function word(id: string, english: string, czech: string, picture: Picture): VocabularyWord {
  return { id, english, czech, picture }
}

/**
 * Slovní zásoba podle týdenních plánů angličtiny 1. třídy (září–prosinec 2026).
 * Nový týdenní plán = nové téma nebo nový týden u existujícího tématu, nic jiného se nemění.
 * Pravopis a výběr slov jsou britské (colour, rubber), stejně jako ve škole.
 */
export const ENGLISH_TOPICS: readonly VocabularyTopic[] = [
  {
    kind: 'vocabulary',
    id: 'en-winter',
    title: { cs: 'Sněhulák a zima', en: 'Snowman and winter' },
    emoji: '⛄',
    schoolWeeks: [{ from: '2026-12-07', to: '2026-12-11' }],
    words: [
      word('snowman', 'snowman', 'sněhulák', emoji('⛄')),
      word('buttons', 'buttons', 'knoflíky', { kind: 'illustration', illustrationId: 'buttons' }),
      word('hat', 'hat', 'klobouk', emoji('🎩')),
      word('scarf', 'scarf', 'šála', emoji('🧣')),
      word('snowflake', 'snowflake', 'sněhová vločka', emoji('❄️')),
      word('eyes', 'eyes', 'oči', emoji('👀')),
      word('nose', 'nose', 'nos', emoji('👃')),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-opposites',
    title: { cs: 'Opaky', en: 'Opposites' },
    emoji: '↔️',
    schoolWeeks: [
      { from: '2026-11-23', to: '2026-11-27' },
      { from: '2026-11-30', to: '2026-12-04' },
    ],
    words: [
      // Otevřená dlaň a pěst – přesně jako v písničce „Open shut them“.
      word('open', 'open', 'otevřít', emoji('🖐️')),
      word('shut', 'shut', 'zavřít', emoji('✊')),
      // Šipky nahoru/dolů by dítě četlo jako „up/down“, proto vlastní obrázek postavičky.
      word('forward', 'forward', 'dopředu', { kind: 'illustration', illustrationId: 'forward' }),
      word('back', 'back', 'dozadu', { kind: 'illustration', illustrationId: 'back' }),
      word('happy', 'happy', 'veselý', emoji('😀')),
      word('sad', 'sad', 'smutný', emoji('😢')),
      word('hot', 'hot', 'horký', emoji('🥵')),
      word('cold', 'cold', 'studený', emoji('🥶')),
      word('yes', 'yes', 'ano', emoji('👍')),
      word('no', 'no', 'ne', emoji('👎')),
      word('good-morning', 'Good morning!', 'Dobré ráno!', emoji('🌅')),
      word('good-night', 'Good night!', 'Dobrou noc!', emoji('🌙')),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-fruit-veg',
    title: { cs: 'Ovoce a zelenina', en: 'Fruit and vegetables' },
    emoji: '🍎',
    schoolWeeks: [
      { from: '2026-11-09', to: '2026-11-13' },
      { from: '2026-11-16', to: '2026-11-20' },
    ],
    words: [
      word('fruits', 'fruits', 'ovoce', emoji('🍌🍇')),
      word('vegetables', 'vegetables', 'zelenina', emoji('🥦🥕')),
      word('apple', 'apple', 'jablko', emoji('🍎')),
      word('pear', 'pear', 'hruška', emoji('🍐')),
      word('grapes', 'grapes', 'hrozny', emoji('🍇')),
      word('plum', 'plum', 'švestka', { kind: 'illustration', illustrationId: 'plum' }),
      word('watermelon', 'watermelon', 'meloun', emoji('🍉')),
      word('carrot', 'carrot', 'mrkev', emoji('🥕')),
      word('onion', 'onion', 'cibule', emoji('🧅')),
      word('pumpkin', 'pumpkin', 'dýně', emoji('🎃')),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-halloween',
    title: { cs: 'Halloween', en: 'Halloween' },
    emoji: '🦇',
    schoolWeeks: [{ from: '2026-10-19', to: '2026-10-23' }],
    words: [
      word('wings', 'wings', 'křídla', { kind: 'illustration', illustrationId: 'bat-wings' }),
      word('fangs', 'fangs', 'tesáky', { kind: 'illustration', illustrationId: 'dog-fangs' }),
      word('claws', 'claws', 'drápy', { kind: 'illustration', illustrationId: 'cat-claws' }),
      word('fins', 'fins', 'ploutve', { kind: 'illustration', illustrationId: 'fish-fins' }),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-places',
    title: { cs: 'Krajina a město', en: 'Places' },
    emoji: '🏞️',
    schoolWeeks: [
      { from: '2026-10-05', to: '2026-10-09' },
      { from: '2026-10-12', to: '2026-10-16' },
      { from: '2026-11-02', to: '2026-11-06' },
    ],
    words: [
      word('mountain', 'mountain', 'hora', emoji('⛰️')),
      word('river', 'river', 'řeka', emoji('🏞️')),
      word('forest', 'forest', 'les', emoji('🌲🌲')),
      word('tree', 'tree', 'strom', emoji('🌳')),
      word('house', 'house', 'dům', emoji('🏠')),
      word('park', 'park', 'park', emoji('⛲')),
      word('playground', 'playground', 'hřiště', emoji('🛝')),
      word('road', 'road', 'silnice', emoji('🛣️')),
      word('city', 'city', 'město', emoji('🏙️')),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-school',
    title: { cs: 'Ve škole', en: 'At school' },
    emoji: '🎒',
    schoolWeeks: [
      { from: '2026-09-14', to: '2026-09-18' },
      { from: '2026-09-21', to: '2026-09-25' },
      { from: '2026-09-28', to: '2026-10-02' },
    ],
    words: [
      word('bag', 'bag', 'taška', emoji('🎒')),
      word('book', 'book', 'kniha', emoji('📕')),
      word('pen', 'pen', 'pero', emoji('🖊️')),
      word('pencil', 'pencil', 'tužka', emoji('✏️')),
      word('pencil-case', 'pencil case', 'penál', { kind: 'illustration', illustrationId: 'pencil-case' }),
      word('chair', 'chair', 'židle', emoji('🪑')),
      word('table', 'table', 'stůl', { kind: 'illustration', illustrationId: 'table' }),
      word('teacher', 'teacher', 'učitel / učitelka', emoji('🧑‍🏫')),
      word('ruler', 'ruler', 'pravítko', emoji('📏')),
      word('rubber', 'rubber', 'guma', { kind: 'illustration', illustrationId: 'rubber' }),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-colours',
    title: { cs: 'Barvy', en: 'Colours' },
    emoji: '🎨',
    schoolWeeks: [
      { from: '2026-09-21', to: '2026-09-25' },
      { from: '2026-09-28', to: '2026-10-02' },
      { from: '2026-10-05', to: '2026-10-09' },
      { from: '2026-10-12', to: '2026-10-16' },
      { from: '2026-11-02', to: '2026-11-06' },
    ],
    words: [
      word('blue', 'blue', 'modrá', { kind: 'color', color: '#3B82F6' }),
      word('yellow', 'yellow', 'žlutá', { kind: 'color', color: '#FACC15' }),
      word('red', 'red', 'červená', { kind: 'color', color: '#EF4444' }),
      word('purple', 'purple', 'fialová', { kind: 'color', color: '#9333EA' }),
      word('pink', 'pink', 'růžová', { kind: 'color', color: '#F472B6' }),
      word('orange', 'orange', 'oranžová', { kind: 'color', color: '#F97316' }),
      word('brown', 'brown', 'hnědá', { kind: 'color', color: '#92400E' }),
      word('green', 'green', 'zelená', { kind: 'color', color: '#22C55E' }),
    ],
  },
  {
    kind: 'vocabulary',
    id: 'en-numbers',
    title: { cs: 'Čísla 1–10', en: 'Numbers 1–10' },
    emoji: '🔢',
    schoolWeeks: [
      { from: '2026-09-14', to: '2026-09-18' },
      { from: '2026-09-21', to: '2026-09-25' },
      { from: '2026-09-28', to: '2026-10-02' },
      { from: '2026-10-05', to: '2026-10-09' },
      { from: '2026-10-12', to: '2026-10-16' },
      { from: '2026-11-02', to: '2026-11-06' },
    ],
    words: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((english, index) =>
      word(
        `number-${index + 1}`,
        english,
        ['jedna', 'dvě', 'tři', 'čtyři', 'pět', 'šest', 'sedm', 'osm', 'devět', 'deset'][index] ?? '',
        { kind: 'number', value: index + 1 },
      ),
    ),
  },
]

const SCHOOL_WEEKEND_DAYS = 2

/**
 * Téma, které se ve škole probírá teď (včetně víkendu po daném týdnu), jinak to naposledy
 * probírané. Rodič tak hned ví, co s dítětem zrovna procvičovat.
 */
export function findCurrentSchoolTopic(
  topics: readonly VocabularyTopic[],
  today: Date,
): { readonly topicId: string; readonly isThisWeek: boolean } | undefined {
  const todayKey = toIsoDate(today)
  let latest: { topicId: string; from: string } | undefined
  for (const topic of topics) {
    for (const week of topic.schoolWeeks) {
      if (todayKey >= week.from && todayKey <= addDays(week.to, SCHOOL_WEEKEND_DAYS)) {
        return { topicId: topic.id, isThisWeek: true }
      }
      if (week.from <= todayKey && (!latest || week.from > latest.from)) latest = { topicId: topic.id, from: week.from }
    }
  }
  return latest ? { topicId: latest.topicId, isThisWeek: false } : undefined
}

function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00`)
  date.setDate(date.getDate() + days)
  return toIsoDate(date)
}

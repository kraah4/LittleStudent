import { ENGLISH_TOPICS } from './englishVocabulary'
import type { Subject, Topic } from './types'

/**
 * Obsah aplikace jako data. Nové téma = nový záznam tady, obrazovky se nemění.
 * Rozsah do 5 bez nuly odpovídá pracovním listům 1. třídy, ze kterých zadání vychází.
 */
export const SUBJECTS: readonly Subject[] = [
  {
    id: 'math',
    title: { cs: 'Matematika', en: 'Maths' },
    emoji: '🧮',
    colorTheme: 'violet',
    topics: [
      // Počítání s obrázky je před sčítáním: na začátku 1. třídy děti teprve převádějí počet na číslo.
      {
        kind: 'arithmetic',
        id: 'count-objects',
        title: { cs: 'Spočítej obrázky', en: 'Count the pictures' },
        emoji: '🐞',
        problemCount: 10,
        rules: { kind: 'pictures', mode: 'count', minNumber: 1, maxNumber: 10 },
      },
      {
        kind: 'arithmetic',
        id: 'count-mixed',
        title: { cs: 'Spočítej jen jeden druh', en: 'Count only one kind' },
        emoji: '🍐',
        problemCount: 10,
        rules: { kind: 'pictures', mode: 'count-mixed', minNumber: 1, maxNumber: 9 },
      },
      {
        kind: 'arithmetic',
        id: 'count-tally',
        title: { cs: 'Čárky', en: 'Tally marks' },
        emoji: '✏️',
        problemCount: 10,
        rules: { kind: 'pictures', mode: 'tally', minNumber: 1, maxNumber: 15 },
      },
      {
        kind: 'arithmetic',
        id: 'picture-sum',
        title: { cs: 'Sčítání s obrázky', en: 'Adding with pictures' },
        emoji: '🍓',
        problemCount: 10,
        rules: { kind: 'pictures', mode: 'groups', minNumber: 2, maxNumber: 10 },
      },
      {
        kind: 'arithmetic',
        id: 'hidden-under-cup',
        title: { cs: 'Co je pod hrnkem?', en: 'What is under the cup?' },
        emoji: '☕',
        problemCount: 10,
        rules: { kind: 'pictures', mode: 'hidden', minNumber: 3, maxNumber: 10 },
      },
      {
        kind: 'quiz',
        id: 'trains',
        title: { cs: 'Vláčky z vagonků', en: 'Trains from wagons' },
        emoji: '🚂',
        questionCount: 10,
        rules: { kind: 'train', minLength: 3, maxLength: 9 },
      },
      {
        kind: 'arithmetic',
        id: 'add-sub-5',
        title: { cs: 'Sčítání a odčítání do 5', en: 'Adding and taking away to 5' },
        emoji: '🍎',
        problemCount: 20,
        rules: { kind: 'arithmetic', operations: ['+', '-'], minNumber: 1, maxNumber: 5 },
      },
      {
        kind: 'arithmetic',
        id: 'add-sub-10',
        title: { cs: 'Sčítání a odčítání do 10', en: 'Adding and taking away to 10' },
        emoji: '🖐️',
        problemCount: 20,
        rules: { kind: 'arithmetic', operations: ['+', '-'], minNumber: 0, maxNumber: 10 },
      },
      {
        kind: 'arithmetic',
        id: 'add-sub-20-no-crossing',
        title: { cs: 'Do 20 bez přechodu přes desítku', en: 'To 20 without crossing ten' },
        emoji: '🧱',
        problemCount: 20,
        rules: {
          kind: 'arithmetic',
          operations: ['+', '-'],
          minNumber: 1,
          maxNumber: 20,
          tenCrossing: 'forbidden',
          requireSecondDecade: true,
        },
      },
      {
        kind: 'arithmetic',
        id: 'add-sub-20-crossing',
        title: { cs: 'Do 20 s přechodem přes desítku', en: 'To 20 crossing ten' },
        emoji: '🚀',
        problemCount: 20,
        rules: {
          kind: 'arithmetic',
          operations: ['+', '-'],
          minNumber: 1,
          maxNumber: 20,
          tenCrossing: 'required',
          requireSecondDecade: true,
        },
      },
      {
        kind: 'quiz',
        id: 'compare-count',
        title: { cs: 'Porovnávání – porovnám počet', en: 'Comparing – which has more?' },
        emoji: '🐊',
        questionCount: 15,
        rules: { kind: 'comparison', minNumber: 1, maxNumber: 10, showAsObjects: true },
      },
      {
        kind: 'quiz',
        id: 'compare-signs',
        title: { cs: 'Porovnávání – píšu znaménka', en: 'Comparing – choose the sign' },
        emoji: '⚖️',
        questionCount: 20,
        rules: { kind: 'comparison', minNumber: 0, maxNumber: 10 },
      },
      {
        kind: 'quiz',
        id: 'compare-harder',
        title: { cs: 'Porovnávání – těžší (do 20, s příklady)', en: 'Comparing – harder (to 20, with sums)' },
        emoji: '🏋️',
        questionCount: 20,
        rules: { kind: 'comparison', minNumber: 1, maxNumber: 20, withExpressions: true },
      },
      {
        kind: 'arithmetic',
        id: 'decompose-5',
        title: { cs: 'Rozklad čísel do 5', en: 'Number bonds to 5' },
        emoji: '🏠',
        problemCount: 15,
        rules: { kind: 'decomposition', minTotal: 2, maxTotal: 5 },
      },
      {
        kind: 'arithmetic',
        id: 'decompose-10',
        title: { cs: 'Rozklad čísel do 10', en: 'Number bonds to 10' },
        emoji: '🏡',
        problemCount: 20,
        rules: { kind: 'decomposition', minTotal: 6, maxTotal: 10 },
      },
      {
        kind: 'arithmetic',
        id: 'decompose-tens',
        title: { cs: 'Rozklad na desítky a jednotky', en: 'Tens and ones' },
        emoji: '🏢',
        problemCount: 15,
        rules: { kind: 'decomposition', minTotal: 11, maxTotal: 19, tensAndUnits: true },
      },
      // Logika podle ukázek Logické olympiády (kategorie MŠ a A1); vyšší kategorie jsou na 1. třídu moc těžké.
      {
        kind: 'quiz',
        id: 'logic-sequence',
        title: { cs: 'Logika: co bude dál?', en: 'Logic: what comes next?' },
        emoji: '🔁',
        questionCount: 10,
        rules: { kind: 'sequence', level: 'easy' },
      },
      {
        kind: 'quiz',
        id: 'logic-sequence-harder',
        title: { cs: 'Logika: co bude dál? (těžší)', en: 'Logic: what comes next? (harder)' },
        emoji: '🔄',
        questionCount: 10,
        rules: { kind: 'sequence', level: 'harder' },
      },
      {
        kind: 'quiz',
        id: 'logic-shadow',
        title: { cs: 'Logika: najdi stín', en: 'Logic: find the shadow' },
        emoji: '🌑',
        questionCount: 10,
        rules: { kind: 'shadow' },
      },
      {
        kind: 'quiz',
        id: 'logic-grid-3',
        title: { cs: 'Logika: doplň tabulku 3×3', en: 'Logic: fill the 3×3 grid' },
        emoji: '🔲',
        questionCount: 8,
        rules: { kind: 'latin-grid', size: 3, symbolSet: 'shapes' },
      },
      {
        kind: 'quiz',
        id: 'logic-grid-4',
        title: { cs: 'Logika: doplň tabulku 4×4', en: 'Logic: fill the 4×4 grid' },
        emoji: '🟦',
        questionCount: 8,
        rules: { kind: 'latin-grid', size: 4, symbolSet: 'colored-shapes' },
      },
      {
        kind: 'quiz',
        id: 'logic-grid-arrows',
        title: { cs: 'Logika: tabulka se šipkami', en: 'Logic: arrow grid' },
        emoji: '↗️',
        questionCount: 8,
        rules: { kind: 'latin-grid', size: 4, symbolSet: 'arrows' },
      },
      {
        kind: 'quiz',
        id: 'logic-circle',
        title: { cs: 'Logika: doplň kruh', en: 'Logic: complete the circle' },
        emoji: '🧩',
        questionCount: 8,
        rules: { kind: 'circle-quarter' },
      },
    ],
  },
  {
    id: 'english',
    title: { cs: 'Angličtina', en: 'English' },
    emoji: '💂',
    colorTheme: 'blue',
    topics: ENGLISH_TOPICS,
  },
  {
    id: 'czech',
    title: { cs: 'Čtení a psaní', en: 'Reading and writing' },
    emoji: '✏️',
    colorTheme: 'orange',
    topics: [
      {
        kind: 'quiz',
        id: 'letters-print-case',
        title: { cs: 'Písmena: velká a malá tiskací', en: 'Letters: capital and small print' },
        emoji: '🔠',
        questionCount: 15,
        rules: { kind: 'letter-forms', formPairs: [['print-upper', 'print-lower']] },
      },
      {
        kind: 'quiz',
        id: 'letters-script-case',
        title: { cs: 'Písmena: velká a malá psací', en: 'Letters: capital and small cursive' },
        emoji: '✍️',
        questionCount: 15,
        rules: { kind: 'letter-forms', formPairs: [['script-upper', 'script-lower']] },
      },
      {
        kind: 'quiz',
        id: 'letters-print-script',
        title: { cs: 'Písmena: tiskací a psací', en: 'Letters: print and cursive' },
        emoji: '📝',
        questionCount: 15,
        rules: {
          kind: 'letter-forms',
          formPairs: [
            ['print-lower', 'script-lower'],
            ['print-upper', 'script-upper'],
          ],
        },
      },
      {
        kind: 'quiz',
        id: 'letters-all-forms',
        title: { cs: 'Písmena: všechny čtyři tvary', en: 'Letters: all four shapes' },
        emoji: '🌟',
        questionCount: 20,
        rules: {
          kind: 'letter-forms',
          formPairs: [
            ['print-upper', 'print-lower'],
            ['script-upper', 'script-lower'],
            ['print-lower', 'script-lower'],
            ['print-upper', 'script-upper'],
            ['print-upper', 'script-lower'],
            ['print-lower', 'script-upper'],
          ],
        },
      },
    ],
  },
  {
    id: 'nature',
    title: { cs: 'Prvouka', en: 'Science' },
    emoji: '🌱',
    colorTheme: 'green',
    topics: [
      {
        kind: 'quiz',
        id: 'plant-parts',
        title: { cs: 'Části rostliny', en: 'Parts of a plant' },
        emoji: '🌷',
        questionCount: 10,
        rules: { kind: 'plant-parts' },
      },
      {
        kind: 'quiz',
        id: 'eaten-part',
        title: { cs: 'Ovoce a zelenina: kterou část jíme?', en: 'Fruit and veg: which part do we eat?' },
        emoji: '🥕',
        questionCount: 12,
        rules: { kind: 'eaten-part' },
      },
      {
        kind: 'quiz',
        id: 'tree-parts',
        title: { cs: 'Části stromu', en: 'Parts of a tree' },
        emoji: '🌳',
        questionCount: 12,
        rules: { kind: 'tree-parts' },
      },
      {
        kind: 'quiz',
        id: 'tree-groups',
        title: { cs: 'Listnatý, jehličnatý, nebo keř?', en: 'Broadleaf, conifer or shrub?' },
        emoji: '🌲',
        questionCount: 13,
        rules: { kind: 'tree-groups' },
      },
      {
        kind: 'quiz',
        id: 'tree-fruit',
        title: { cs: 'Čí je to plod?', en: 'Whose fruit is it?' },
        emoji: '🌰',
        questionCount: 13,
        rules: { kind: 'tree-fruit' },
      },
      {
        kind: 'quiz',
        id: 'tree-names',
        title: { cs: 'Poznáš strom?', en: 'Do you know the tree?' },
        emoji: '🍁',
        questionCount: 13,
        rules: { kind: 'tree-names' },
      },
      {
        kind: 'quiz',
        id: 'pedestrian',
        title: { cs: 'Jsem chodec', en: 'I am a pedestrian' },
        emoji: '🚸',
        questionCount: 10,
        rules: { kind: 'pedestrian' },
      },
    ],
  },
]

export function findSubjectById(subjectId: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.id === subjectId)
}

export function findTopicById(topicId: string): Topic | undefined {
  for (const subject of SUBJECTS) {
    const topic = subject.topics.find((candidate) => candidate.id === topicId)
    if (topic) return topic
  }
  return undefined
}

export function findSubjectOfTopic(topicId: string): Subject | undefined {
  return SUBJECTS.find((subject) => subject.topics.some((topic) => topic.id === topicId))
}

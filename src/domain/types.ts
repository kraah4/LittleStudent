export type AppLanguage = 'cs' | 'en'

/** Text ve všech jazycích aplikace. Typ hlídá, že žádný překlad nechybí. */
export type LocalizedText = Readonly<Record<AppLanguage, string>>

export type ArithmeticOperation = '+' | '-'

export interface ArithmeticProblem {
  readonly left: number
  readonly operation: ArithmeticOperation
  readonly right: number
  readonly answer: number
  /** Jak příklad ukázat; bez hodnoty jako rovnici „3 + 2 = ?“. */
  readonly presentation?: NumberHousePresentation | PicturePresentation
}

/**
 * Rozklad čísla jako školní „domeček“: ve střeše celek, v patře dvě části.
 * Příklad je pak zapsaný jako odčítání celek − známá část = chybějící část
 * (left = celek, right = známá část, answer = chybějící část), takže pro něj
 * platí stejné vyhodnocení, pokusy i nápovědy jako pro ostatní příklady.
 */
export interface NumberHousePresentation {
  readonly kind: 'house'
  /** Na které straně patra stojí známé číslo; na druhé je okénko pro odpověď. */
  readonly knownSide: 'left' | 'right'
}

/**
 * Úloha s obrázky místo zapsaného příkladu. Čísla v ArithmeticProblem zůstávají, aby platilo
 * stejné vyhodnocení, pokusy i statistiky:
 * - count: left = počet hledaných obrázků (right 0); items jsou všechny obrázky v zamíchaném pořadí,
 *   u smíchaných i s jinými druhy,
 * - groups: dvě skupinky, left + right = answer,
 * - hidden: left = celkem, right = kolik je vidět, answer = kolik je schované pod hrnkem,
 * - tally: left = počet čárek (right 0).
 */
export type PicturePresentation =
  | { readonly kind: 'count'; readonly objectId: string; readonly items: readonly string[] }
  | { readonly kind: 'groups'; readonly objectId: string }
  | { readonly kind: 'hidden'; readonly objectId: string }
  | { readonly kind: 'tally' }

export type PictureMode = 'count' | 'count-mixed' | 'groups' | 'hidden' | 'tally'

/** Počítání obrázků a čárek: rozsah se týká výsledku (u schovaných a skupinek celku). */
export interface PictureGeneratorRules {
  readonly kind: 'pictures'
  readonly mode: PictureMode
  readonly minNumber: number
  readonly maxNumber: number
}

/** Rozklad čísel v domečku: celek se rozloží na dvě nenulové části. */
export interface DecompositionGeneratorRules {
  readonly kind: 'decomposition'
  readonly minTotal: number
  readonly maxTotal: number
  /** Rozklad na desítky a jednotky (14 = 10 + 4) místo libovolných dvojic. */
  readonly tensAndUnits?: boolean
}

/** Pravidla, ze kterých se generují příklady jednoho tématu. */
export interface ArithmeticGeneratorRules {
  readonly kind: 'arithmetic'
  readonly operations: readonly ArithmeticOperation[]
  /** Nejmenší povolené číslo v příkladu (operand i výsledek). */
  readonly minNumber: number
  /** Největší povolené číslo v příkladu (operand i výsledek). */
  readonly maxNumber: number
  /**
   * Přechod přes desítku (8 + 5, 13 − 5). Ve škole se učí až po počítání bez přechodu,
   * proto ho jde zakázat nebo naopak vyžadovat.
   */
  readonly tenCrossing?: 'forbidden' | 'required'
  /** Aspoň jedno číslo v příkladu musí být větší než 10 – jinak by „do 20“ obsahovalo i snadné příklady do 10. */
  readonly requireSecondDecade?: boolean
}

export type IllustrationId =
  | 'pencil-case'
  | 'table'
  | 'rubber'
  | 'plum'
  | 'buttons'
  | 'forward'
  | 'back'
  | 'radish'
  | 'kohlrabi'
  | 'bat-wings'
  | 'dog-fangs'
  | 'cat-claws'
  | 'fish-fins'

/** Jak se slovíčko zobrazí: emoji, barevná skvrna, vlastní ilustrace, nebo číslo s tečkami. */
export type Picture =
  | { readonly kind: 'emoji'; readonly emoji: string }
  | { readonly kind: 'color'; readonly color: string }
  | { readonly kind: 'illustration'; readonly illustrationId: IllustrationId }
  | { readonly kind: 'number'; readonly value: number }

export interface VocabularyWord {
  readonly id: string
  /** Britský pravopis (colour, rubber) – škola učí britskou angličtinu. */
  readonly english: string
  readonly czech: string
  readonly picture: Picture
}

/** Týden, kdy se téma probíralo ve škole (ISO data, včetně). */
export interface SchoolWeek {
  readonly from: string
  readonly to: string
}

export interface ArithmeticTopic {
  readonly kind: 'arithmetic'
  readonly id: string
  readonly title: LocalizedText
  readonly emoji: string
  readonly problemCount: number
  readonly rules: ArithmeticGeneratorRules | DecompositionGeneratorRules | PictureGeneratorRules
  readonly comingSoon?: boolean
}

export type ComparisonSign = '<' | '=' | '>'

/** Porovnávání: dvě strany a dítě vybere znaménko. */
export interface ComparisonQuizRules {
  readonly kind: 'comparison'
  readonly minNumber: number
  readonly maxNumber: number
  /** Místo čísel skupinky obrázků – dítě je nejdřív spočítá. */
  readonly showAsObjects?: boolean
  /** Na jedné straně příklad (3 + 4 ☐ 6) – těžší varianta. */
  readonly withExpressions?: boolean
}

export type PlantPart = 'root' | 'stem' | 'leaf' | 'flower' | 'fruit'

/** Části stromu, jak je učí prvouka. */
export type TreePart = 'roots' | 'trunk' | 'crown' | 'branches' | 'leaves' | 'fruit'

/** Obrázky k tématu „Jsem chodec“ (semafory, značky, situace na ulici). */
export type SafetyPictureId =
  | 'light-pedestrian-green'
  | 'light-pedestrian-red'
  | 'light-car-green'
  | 'light-car-red'
  | 'sign-crossing'
  | 'sign-children'
  | 'sign-no-pedestrians'
  | 'sign-footpath'
  | 'scene-crossing'
  | 'scene-between-cars'
  | 'scene-bend'
  | 'scene-sidewalk'
  | 'scene-road-edge'
  | 'look-left-right-left'
  | 'look-right-only'
  | 'look-straight'
  | 'look-phone'
  | 'reflective-band'
  | 'night-dark-clothes'

/** Prvouka: dítě ukáže zadanou část rostliny. */
export interface PlantPartsQuizRules {
  readonly kind: 'plant-parts'
}

/** Prvouka: u ovoce a zeleniny dítě určí, kterou část rostliny jíme. */
export interface EatenPartQuizRules {
  readonly kind: 'eaten-part'
}

/** Tvar písmene: malé/velké × tiskací/psací. */
export type LetterForm = 'print-upper' | 'print-lower' | 'script-upper' | 'script-lower'

/** Čeština: k písmenu v jednom tvaru dítě najde stejné písmeno v jiném tvaru. */
export interface LetterFormsQuizRules {
  readonly kind: 'letter-forms'
  /** Dvojice tvarů (ukázaný → hledaný), ze kterých se kola losují; použijí se oběma směry. */
  readonly formPairs: readonly (readonly [LetterForm, LetterForm])[]
}

/** „Co bude dál?“ – lehčí řady obrázků (AB, AAB…), těžší přidají otáčení a delší vzory. */
export interface SequenceQuizRules {
  readonly kind: 'sequence'
  readonly level: 'easy' | 'harder'
}

/**
 * „Doplň tabulku“ podle Logické olympiády: v každém řádku i sloupci je každý symbol jednou.
 * Sada symbolů určuje, čím se možnosti liší – jen tvarem, tvarem a barvou, nebo směrem a podkladem.
 */
export interface LatinGridQuizRules {
  readonly kind: 'latin-grid'
  readonly size: 3 | 4
  readonly symbolSet: 'shapes' | 'colored-shapes' | 'arrows'
}

/** „Najdi stín“ – obrázek a stíny podobných věcí (nebo naopak). */
export interface ShadowQuizRules {
  readonly kind: 'shadow'
}

/** „Doplň kruh“ – chybí jedna čtvrtka; musí sedět obrázkem i natočením. */
/** Vláčky z vagonků: které dva vagonky dají dohromady délku kolejí (rozklad čísla). */
export interface TrainQuizRules {
  readonly kind: 'train'
  readonly minLength: number
  readonly maxLength: number
}

export interface CircleQuarterQuizRules {
  readonly kind: 'circle-quarter'
}

export interface TreePartsQuizRules {
  readonly kind: 'tree-parts'
}

/** Stromy z fotek: listnatý / jehličnatý / keř. */
export interface TreeGroupsQuizRules {
  readonly kind: 'tree-groups'
}

/** Čí je to plod? Fotka plodu a fotky stromů (nebo naopak). */
export interface TreeFruitQuizRules {
  readonly kind: 'tree-fruit'
}

/** Poznávání stromů podle fotky celého stromu nebo listu. */
export interface TreeNamesQuizRules {
  readonly kind: 'tree-names'
}

export interface PedestrianQuizRules {
  readonly kind: 'pedestrian'
}

export type QuizRules =
  | ComparisonQuizRules
  | PlantPartsQuizRules
  | EatenPartQuizRules
  | LetterFormsQuizRules
  | SequenceQuizRules
  | LatinGridQuizRules
  | ShadowQuizRules
  | CircleQuarterQuizRules
  | TrainQuizRules
  | TreePartsQuizRules
  | TreeGroupsQuizRules
  | TreeFruitQuizRules
  | TreeNamesQuizRules
  | PedestrianQuizRules

/** Téma, kde dítě vybírá jednu z nabízených možností (znaménko, část rostliny, písmeno). */
export interface QuizTopic {
  readonly kind: 'quiz'
  readonly id: string
  readonly title: LocalizedText
  readonly emoji: string
  readonly questionCount: number
  readonly rules: QuizRules
  readonly comingSoon?: boolean
}

export interface VocabularyTopic {
  readonly kind: 'vocabulary'
  readonly id: string
  readonly title: LocalizedText
  readonly emoji: string
  readonly words: readonly VocabularyWord[]
  readonly schoolWeeks: readonly SchoolWeek[]
  readonly comingSoon?: boolean
}

export type Topic = ArithmeticTopic | VocabularyTopic | QuizTopic

export interface Subject {
  readonly id: string
  readonly title: LocalizedText
  readonly emoji: string
  /** Barevný motiv karty, klíč do palety v UI. */
  readonly colorTheme: 'violet' | 'orange' | 'green' | 'blue' | 'pink'
  readonly topics: readonly Topic[]
  readonly comingSoon?: boolean
}

export type VocabularyActivity = 'dictionary' | 'listen-and-tap' | 'memory'

export type StarRating = 0 | 1 | 2 | 3

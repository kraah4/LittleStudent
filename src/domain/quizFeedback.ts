import type { FeedbackMessage } from './feedback'
import { LETTER_FORM_NAMES } from './letters'
import { describeNumber } from './numberWords'
import { requirePedestrianQuestion } from './pedestrian'
import { PLANT_PART_NAMES, requireFood } from './plants'
import { parseTrainOption } from './trains'
import { TREE_GROUP_NAMES, TREE_PART_NAMES, requireTreeSpecies } from './trees'
import type { ComparisonSide, QuizQuestion } from './quiz'
import type { AppLanguage, ComparisonSign, TreePart } from './types'

/** Kmen a koruna jsou jednotné číslo, ostatní části stromu množné – věta se tomu musí přizpůsobit. */
const SINGULAR_TREE_PARTS: readonly TreePart[] = ['trunk', 'crown']

const SIGN_WORDS: Readonly<Record<AppLanguage, Record<ComparisonSign, string>>> = {
  cs: { '<': 'je méně než', '=': 'se rovná', '>': 'je více než' },
  en: { '<': 'is less than', '=': 'is equal to', '>': 'is more than' },
}

export function formatComparisonSide(side: ComparisonSide): string {
  if (!side.expression) return String(side.value)
  const { left, operation, right } = side.expression
  return `${left} ${operation === '+' ? '+' : '−'} ${right}`
}

function speakComparisonSide(side: ComparisonSide, language: AppLanguage): string {
  if (!side.expression) return describeNumber(side.value, language)
  const { left, operation, right } = side.expression
  const operationWord = operation === '+' ? 'plus' : language === 'cs' ? 'mínus' : 'minus'
  return `${describeNumber(left, language)} ${operationWord} ${describeNumber(right, language)}`
}

function capitalize(text: string): string {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1)
}

/** Co zazní na začátku kola – zadání, aby dítě nemuselo umět číst pokyny. */
export function describeQuizQuestion(question: QuizQuestion, language: AppLanguage): string {
  switch (question.kind) {
    case 'comparison':
      if (question.objectEmoji) return language === 'cs' ? 'Kde je víc? Vyber znaménko.' : 'Where are there more? Choose the sign.'
      return language === 'cs'
        ? `Porovnej: ${speakComparisonSide(question.left, 'cs')} a ${speakComparisonSide(question.right, 'cs')}.`
        : `Compare ${speakComparisonSide(question.left, 'en')} and ${speakComparisonSide(question.right, 'en')}.`
    case 'plant-part':
      return language === 'cs'
        ? `Kde je ${PLANT_PART_NAMES[question.correctOptionId].cs}?`
        : `Where is the ${PLANT_PART_NAMES[question.correctOptionId].en}?`
    case 'eaten-part': {
      const food = requireFood(question.foodId)
      return language === 'cs'
        ? `${food.name.cs}. Kterou část rostliny jíme?`
        : `${food.name.en}. Which part of the plant do we eat?`
    }
    case 'letter-forms':
      return language === 'cs'
        ? `Najdi stejné písmeno: ${LETTER_FORM_NAMES[question.askedForm].cs}.`
        : `Find the same letter: ${LETTER_FORM_NAMES[question.askedForm].en}.`
    case 'latin-grid':
      return language === 'cs'
        ? 'V každém řádku i sloupci je každý obrázek jen jednou. Co patří místo otazníku?'
        : 'Each picture is only once in every row and column. What goes in place of the question mark?'
    case 'sequence':
      return language === 'cs' ? 'Co bude dál?' : 'What comes next?'
    case 'shadow':
      return question.shadow.shownAs === 'picture'
        ? language === 'cs' ? 'Najdi správný stín.' : 'Find the right shadow.'
        : language === 'cs' ? 'Čí je to stín?' : 'Whose shadow is this?'
    case 'circle-quarter':
      return language === 'cs' ? 'Která část kruhu chybí?' : 'Which part of the circle is missing?'
    case 'train': {
      const length = describeNumber(question.train.targetLength, language)
      return language === 'cs' ? `Které dva vagonky dají dohromady ${length}?` : `Which two wagons make ${length} together?`
    }
    case 'tree-part': {
      const isSingular = SINGULAR_TREE_PARTS.includes(question.correctOptionId)
      const name = TREE_PART_NAMES[question.correctOptionId][language]
      if (language === 'cs') return `Kde ${isSingular ? 'je' : 'jsou'} ${name}?`
      return `Where ${isSingular ? 'is' : 'are'} the ${name}?`
    }
    case 'tree-group':
      return language === 'cs' ? 'Je to listnatý strom, jehličnatý strom, nebo keř?' : 'Is it a broadleaf tree, a conifer, or a shrub?'
    case 'tree-fruit': {
      const species = requireTreeSpecies(question.speciesId)
      if (question.direction === 'fruit-to-tree') {
        // Název plodu napřed: „šípky“ i „žalud“ pak sedí do stejné věty a ta platí i pro keře.
        return language === 'cs'
          ? `${capitalize(species.fruitName.cs)}. Na kterém stromě nebo keři to roste?`
          : `${capitalize(species.fruitName.en)}. Which tree or shrub does it grow on?`
      }
      return language === 'cs' ? `Jaký plod má ${species.name.cs}?` : `Which fruit does the ${species.name.en} have?`
    }
    case 'tree-name':
      return question.photoKind === 'tree'
        ? language === 'cs' ? 'Jaký je to strom nebo keř?' : 'Which tree or shrub is this?'
        : language === 'cs' ? 'Ze kterého stromu nebo keře je tento list?' : 'Which tree or shrub is this leaf from?'
    case 'pedestrian':
      return requirePedestrianQuestion(question.questionId).prompt[language]
  }
}

/** Hláška po vyčerpání pokusů: ukáže správnou odpověď a u porovnávání i proč. */
export function describeRevealedQuizAnswer(question: QuizQuestion, language: AppLanguage): FeedbackMessage {
  const comfort = language === 'cs' ? 'Nevadí, příště to dáš!' : "Never mind, you'll get it next time!"
  switch (question.kind) {
    case 'comparison': {
      const { left, right, correctOptionId: sign } = question
      const text = `${formatComparisonSide(left)} ${sign} ${formatComparisonSide(right)}`
      const valuesSentence = `${describeNumber(left.value, language)} ${SIGN_WORDS[language][sign]} ${describeNumber(right.value, language)}.`
      const resultOf = (side: ComparisonSide) =>
        side.expression
          ? `${speakComparisonSide(side, language)} ${language === 'cs' ? 'je' : 'is'} ${describeNumber(side.value, language)}. `
          : ''
      return {
        text: `${language === 'cs' ? 'Správně je' : 'The answer is'} ${text} 🍀`,
        spoken: `${resultOf(left)}${resultOf(right)}${valuesSentence} ${comfort}`,
      }
    }
    case 'plant-part':
    case 'eaten-part': {
      const partName = PLANT_PART_NAMES[question.correctOptionId][language]
      const prefix =
        question.kind === 'eaten-part'
          ? `${requireFood(question.foodId).name[language]}: ${language === 'cs' ? 'jíme' : 'we eat the'} ${partName}`
          : `${language === 'cs' ? 'Tohle je' : 'This is the'} ${partName}`
      return { text: `${prefix} 🍀`, spoken: `${prefix}. ${comfort}` }
    }
    case 'train': {
      const [first, second] = parseTrainOption(question.correctOptionId)
      const length = question.train.targetLength
      const spoken =
        language === 'cs'
          ? `${describeNumber(first, 'cs')} a ${describeNumber(second, 'cs')} je ${describeNumber(length, 'cs')}.`
          : `${describeNumber(first, 'en')} and ${describeNumber(second, 'en')} make ${describeNumber(length, 'en')}.`
      return { text: `${first} + ${second} = ${length} 🍀`, spoken: `${spoken} ${comfort}` }
    }
    case 'letter-forms':
    case 'latin-grid':
    case 'sequence':
    case 'shadow':
    case 'circle-quarter':
      return {
        text: `${language === 'cs' ? 'Tohle je ono' : 'This is the one'} 🍀`,
        spoken: comfort,
      }
    case 'tree-part': {
      const isSingular = SINGULAR_TREE_PARTS.includes(question.correctOptionId)
      const lead = language === 'cs' ? (isSingular ? 'Tohle je' : 'Tohle jsou') : isSingular ? 'This is the' : 'These are the'
      const text = `${lead} ${TREE_PART_NAMES[question.correctOptionId][language]}`
      return { text: `${text} 🍀`, spoken: `${text}. ${comfort}` }
    }
    case 'tree-group': {
      const species = requireTreeSpecies(question.speciesId)
      const text = `${species.name[language]}: ${TREE_GROUP_NAMES[question.correctOptionId][language]}`
      return { text: `${text} 🍀`, spoken: `${text}. ${comfort}` }
    }
    case 'tree-fruit':
    case 'tree-name': {
      const species = requireTreeSpecies(question.correctOptionId)
      const text =
        question.kind === 'tree-fruit'
          ? `${species.name[language]}: ${species.fruitName[language]}`
          : `${language === 'cs' ? 'Tohle je' : 'This is'} ${species.name[language]}`
      return { text: `${text} 🍀`, spoken: `${text}. ${comfort}` }
    }
    case 'pedestrian': {
      const reason = requirePedestrianQuestion(question.questionId).reason[language]
      return { text: `${reason} 🍀`, spoken: reason }
    }
  }
}

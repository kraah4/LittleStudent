import type { VocabularyTopic, VocabularyWord } from './types'

export function findWord(topic: VocabularyTopic, wordId: string): VocabularyWord | undefined {
  return topic.words.find((word) => word.id === wordId)
}

export function requireWord(topic: VocabularyTopic, wordId: string): VocabularyWord {
  const word = findWord(topic, wordId)
  if (!word) throw new Error(`Slovíčko ${wordId} v tématu ${topic.id} neexistuje.`)
  return word
}

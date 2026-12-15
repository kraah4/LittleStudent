import { createContext, useContext, type ReactNode } from 'react'
import type { AppLanguage } from '../domain/types'
import { MESSAGES, type Messages } from './messages'

interface I18nValue {
  readonly language: AppLanguage
  readonly messages: Messages
}

const I18nContext = createContext<I18nValue>({ language: 'cs', messages: MESSAGES.cs })

export function I18nProvider({ language, children }: { readonly language: AppLanguage; readonly children: ReactNode }) {
  return <I18nContext.Provider value={{ language, messages: MESSAGES[language] }}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nValue {
  return useContext(I18nContext)
}

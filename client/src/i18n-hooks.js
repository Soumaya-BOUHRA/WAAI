import { useContext } from 'react'
import { LanguageContext } from './i18n-context'

export function useLang() {
  const context = useContext(LanguageContext)
  if (!context) {
    throw new Error('useLang doit être utilisé dans LanguageProvider.')
  }
  return context
}

export function categoryLabel(t, category) {
  return t(`cat.${category}`)
}

export function levelLabel(t, level) {
  return t(`level.${level}`)
}

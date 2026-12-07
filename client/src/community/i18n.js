import { useCallback } from 'react'
import { useLang } from '../i18n-hooks'

export function useCT() {
  const { lang } = useLang()
  return useCallback((fr, ar) => (lang === 'ar' && ar ? ar : fr), [lang])
}

export function pickLocalized(field, lang) {
  return field?.[lang] || field?.fr || field?.ar || ''
}

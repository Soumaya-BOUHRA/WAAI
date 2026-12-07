export function pickLocalized(value, lang) {
  if (!value) return ''
  return value[lang] || value.fr || value.ar || ''
}

export function readingLabel(minutes, lang) {
  const value = minutes?.[lang] || minutes?.fr || 1
  return lang === 'ar' ? `${value} دقيقة قراءة` : `${value} min de lecture`
}

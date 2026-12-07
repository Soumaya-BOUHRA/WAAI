const THEME_KEY = 'waai-theme'

export function readStoredTheme() {
  if (typeof window === 'undefined') return 'light'
  try {
    const stored = window.localStorage.getItem(THEME_KEY)
    if (stored === 'dark' || stored === 'light') return stored
  } catch {
    /* stockage indisponible */
  }
  return 'light'
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') return
  const next = theme === 'dark' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', next)
  document.documentElement.style.colorScheme = next
}

export function persistTheme(theme) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(THEME_KEY, theme)
  } catch {
    /* stockage indisponible : le thème reste appliqué pour la session */
  }
}

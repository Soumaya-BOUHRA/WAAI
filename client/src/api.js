const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/$/, '')

async function request(path, { timeout = 6000 } = {}) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)

  try {
    const response = await fetch(`${API_URL}${path}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`API ${response.status}`)
    const payload = await response.json()
    return payload?.data ?? null
  } finally {
    window.clearTimeout(timer)
  }
}

export function fetchStats() {
  return request('/stats')
}

export function fetchLessons({ limit = 12, category } = {}) {
  const params = new URLSearchParams({ limit: String(limit) })
  if (category) params.set('category', category)
  return request(`/lessons?${params.toString()}`)
}

export function formatDate(value, lang = 'fr') {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

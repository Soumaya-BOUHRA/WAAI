const API_URL = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:5000/api')
).replace(/\/$/, '')

const IS_DEV = Boolean(import.meta.env.DEV)

if (IS_DEV) {
  console.info(`[WAAI API] URL de base : ${API_URL}`)
}

export { API_URL }

export class ApiClientError extends Error {
  constructor(message, status = 0, details) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.details = details
  }
}

export async function apiRequest(
  path,
  { method = 'GET', body, token, timeout = 15000, headers = {} } = {},
) {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), timeout)
  const url = `${API_URL}${path}`

  try {
    const response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })

    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }

    if (!response.ok) {
      if (IS_DEV) {
        console.warn(
          `[WAAI API] ${method} ${url} → ${response.status}`,
          payload,
        )
      }
      throw new ApiClientError(
        payload?.message || `Erreur API (${response.status})`,
        response.status,
        payload?.details,
      )
    }

    return payload?.data ?? null
  } catch (error) {
    if (error instanceof ApiClientError) throw error
    if (IS_DEV) {
      console.error(`[WAAI API] ${method} ${url} → échec réseau`, error)
    }
    if (error?.name === 'AbortError') {
      throw new ApiClientError(
        'Le serveur met trop de temps à répondre. Réessaie.',
        0,
      )
    }
    throw new ApiClientError(
      'Connexion au serveur impossible. Vérifie ta connexion.',
      0,
    )
  } finally {
    window.clearTimeout(timer)
  }
}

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

export function fetchLessons({ limit = 12, category, search } = {}) {
  const params = new URLSearchParams({ limit: String(limit) })
  if (category) params.set('category', category)
  if (search) params.set('search', search)
  return request(`/lessons?${params.toString()}`)
}

export function fetchLesson(slug) {
  return request(`/lessons/${encodeURIComponent(slug)}`).then((data) => data?.lesson)
}

export function fetchInstitutions() {
  return request('/institutions')
}

export function fetchInstitution(slug, { token } = {}) {
  return apiRequest(`/institutions/${encodeURIComponent(slug)}`, { token })
}

export function sendFeedback(payload) {
  return apiRequest('/feedback', { method: 'POST', body: payload })
}

export function askAssistant({ question, language, contextSlug, token }) {
  return apiRequest('/assistant/ask', {
    method: 'POST',
    token,
    body: { question, language, contextSlug },
    timeout: 45000,
  })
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

export function formatShortDate(value, lang = 'fr') {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA' : 'fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

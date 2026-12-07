import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest } from './api'
import { AuthContext } from './auth-context'
import { useAuth } from './auth-hooks'
import { useLocation, useNavigate } from './router-hooks'
import { useLang } from './i18n-hooks'
import { LOGO_URL } from './data'

const TOKEN_KEY = 'waai_token'

function readToken() {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(TOKEN_KEY)
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(readToken()))

  const clearSession = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY)
    setToken(null)
    setUser(null)
    setLoading(false)
  }, [])

  useEffect(() => {
    if (!token) return undefined

    let alive = true

    apiRequest('/auth/me', { token })
      .then((data) => {
        if (alive) setUser(data?.user || null)
      })
      .catch((error) => {
        if (!alive) return
        if (error?.status === 401 || error?.status === 403) {
          clearSession()
        }
      })
      .finally(() => {
        if (alive) setLoading(false)
      })

    return () => {
      alive = false
    }
  }, [token, clearSession])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    const onStorage = (event) => {
      if (event.key !== TOKEN_KEY) return
      if (!event.newValue) {
        setToken(null)
        setUser(null)
        setLoading(false)
        return
      }
      setLoading(true)
      setToken((current) =>
        current === event.newValue ? current : event.newValue,
      )
    }

    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const persistSession = useCallback((data) => {
    if (!data?.token) return
    window.localStorage.setItem(TOKEN_KEY, data.token)
    setToken(data.token)
    setUser(data.user || null)
  }, [])

  const login = useCallback(
    async (email, password) => {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      persistSession(data)
      return data.user
    },
    [persistSession],
  )

  const register = useCallback(
    async (payload) => {
      const data = await apiRequest('/auth/register', {
        method: 'POST',
        body: payload,
      })
      persistSession(data)
      return data.user
    },
    [persistSession],
  )

  const loginWithGoogle = useCallback(
    async (credential, language) => {
      const data = await apiRequest('/auth/google', {
        method: 'POST',
        body: { credential, language },
      })
      persistSession(data)
      return data.user
    },
    [persistSession],
  )

  const applySession = useCallback((data) => {
    persistSession(data)
  }, [persistSession])

  const updateUser = useCallback((nextUser) => {
    setUser((current) => ({ ...(current || {}), ...nextUser }))
  }, [])

  const refresh = useCallback(async () => {
    if (!token) return null
    try {
      const data = await apiRequest('/auth/me', { token })
      setUser(data?.user || null)
      return data?.user || null
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        clearSession()
        return null
      }
      throw error
    }
  }, [token, clearSession])

  const logout = useCallback(async () => {
    try {
      if (token) {
        await apiRequest('/auth/logout', { method: 'POST', token })
      }
    } catch {
      // La session est locale : la déconnexion doit rester possible hors ligne.
    } finally {
      clearSession()
    }
  }, [token, clearSession])

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      login,
      register,
      loginWithGoogle,
      logout,
      refresh,
      updateUser,
      applySession,
    }),
    [
      user,
      token,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      refresh,
      updateUser,
      applySession,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function AuthLoader() {
  return (
    <div className="auth-loader" role="status" aria-live="polite">
      <img src={LOGO_URL} alt="WAAI" />
      <span className="spinner" />
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { loading, isAuthenticated } = useAuth()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { t } = useLang()

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      const next = encodeURIComponent(`${pathname}${search}`)
      navigate(`/login?next=${next}`, { replace: true })
    }
  }, [loading, isAuthenticated, pathname, search, navigate])

  if (loading) {
    return (
      <div className="route-loading">
        <AuthLoader />
        <p>{t('common.loading')}</p>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null
  }

  return children
}

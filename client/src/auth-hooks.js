import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { apiRequest } from './api'
import { AuthContext } from './auth-context'

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth doit être utilisé dans AuthProvider.')
  }
  return context
}

export function useApi(path, { enabled = true } = {}) {
  const { token } = useAuth()
  const active = enabled && Boolean(path)
  const requestKey = active ? `${token || ''}|${path}` : ''
  const [state, setState] = useState(() => ({
    key: requestKey,
    data: null,
    loading: active,
    error: null,
  }))
  const requestId = useRef(0)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const execute = useCallback(async () => {
    if (!active) return null
    const id = ++requestId.current

    try {
      const result = await apiRequest(path, { token })
      if (mounted.current && id === requestId.current) {
        setState({ key: requestKey, data: result, loading: false, error: null })
      }
      return result
    } catch (err) {
      if (mounted.current && id === requestId.current) {
        setState({
          key: requestKey,
          data: null,
          loading: false,
          error: err?.message || 'Erreur de chargement.',
        })
      }
      return null
    }
  }, [active, path, token, requestKey])

  useEffect(() => {
    if (!active) return undefined

    let cancelled = false
    const id = ++requestId.current

    apiRequest(path, { token })
      .then((result) => {
        if (!cancelled && mounted.current && id === requestId.current) {
          setState({ key: requestKey, data: result, loading: false, error: null })
        }
      })
      .catch((err) => {
        if (!cancelled && mounted.current && id === requestId.current) {
          setState({
            key: requestKey,
            data: null,
            loading: false,
            error: err?.message || 'Erreur de chargement.',
          })
        }
      })

    return () => {
      cancelled = true
      requestId.current += 1
    }
  }, [active, path, token, requestKey])

  const reload = useCallback(async () => {
    if (!active) return null
    setState((current) => ({
      ...current,
      key: requestKey,
      loading: true,
      error: null,
    }))
    return execute()
  }, [active, execute, requestKey])

  const setData = useCallback(
    (updater) => {
      setState((current) => ({
        ...current,
        key: requestKey,
        data:
          typeof updater === 'function' ? updater(current.data) : updater,
      }))
    },
    [requestKey],
  )

  const current =
    state.key === requestKey
      ? state
      : { data: null, loading: active, error: null }

  return {
    data: current.data,
    loading: current.loading,
    error: current.error,
    reload,
    setData,
  }
}

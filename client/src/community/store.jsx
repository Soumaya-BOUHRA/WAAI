import { useCallback, useEffect, useMemo, useState } from 'react'
import { CommunityContext } from './store-context'

const KEY = 'waai_community_v1'

function readState() {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function CommunityProvider({ children }) {
  const initial = useMemo(() => readState(), [])
  const [theme, setTheme] = useState(initial.theme === 'light' ? 'light' : 'dark')
  const [joined, setJoined] = useState(() => new Set(initial.joined || []))
  const [savedPosts, setSavedPosts] = useState(() => new Set(initial.savedPosts || []))
  const [likedPosts, setLikedPosts] = useState(() => new Set(initial.likedPosts || []))
  const [readNotifications, setReadNotifications] = useState(
    () => new Set(initial.readNotifications || []),
  )

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.setAttribute('data-waai-theme', theme)
  }, [theme])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const payload = {
      theme,
      joined: [...joined],
      savedPosts: [...savedPosts],
      likedPosts: [...likedPosts],
      readNotifications: [...readNotifications],
    }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(payload))
    } catch {
      /* stockage indisponible : l’interface reste fonctionnelle */
    }
  }, [theme, joined, savedPosts, likedPosts, readNotifications])

  const toggleTheme = useCallback(() => {
    setTheme((value) => (value === 'dark' ? 'light' : 'dark'))
  }, [])

  const toggleJoin = useCallback(
    (slug) => {
      const nextJoined = !joined.has(slug)
      setJoined((current) => {
        const next = new Set(current)
        if (next.has(slug)) next.delete(slug)
        else next.add(slug)
        return next
      })
      return nextJoined
    },
    [joined],
  )

  const toggleSavedPost = useCallback(
    (id) => {
      const nextSaved = !savedPosts.has(id)
      setSavedPosts((current) => {
        const next = new Set(current)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
      return nextSaved
    },
    [savedPosts],
  )

  const toggleLikedPost = useCallback(
    (id) => {
      const nextLiked = !likedPosts.has(id)
      setLikedPosts((current) => {
        const next = new Set(current)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
      return nextLiked
    },
    [likedPosts],
  )

  const markNotificationRead = useCallback((id) => {
    setReadNotifications((current) => {
      if (current.has(id)) return current
      const next = new Set(current)
      next.add(id)
      return next
    })
  }, [])

  const markAllNotificationsRead = useCallback((ids) => {
    setReadNotifications((current) => {
      const next = new Set(current)
      ids.forEach((id) => next.add(id))
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      joined,
      toggleJoin,
      isJoined: (slug) => joined.has(slug),
      savedPosts,
      toggleSavedPost,
      isSaved: (id) => savedPosts.has(id),
      likedPosts,
      toggleLikedPost,
      isLiked: (id) => likedPosts.has(id),
      readNotifications,
      markNotificationRead,
      markAllNotificationsRead,
      isNotificationRead: (id) => readNotifications.has(id),
    }),
    [
      theme,
      toggleTheme,
      joined,
      toggleJoin,
      savedPosts,
      toggleSavedPost,
      likedPosts,
      toggleLikedPost,
      readNotifications,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  )

  return (
    <CommunityContext.Provider value={value}>{children}</CommunityContext.Provider>
  )
}

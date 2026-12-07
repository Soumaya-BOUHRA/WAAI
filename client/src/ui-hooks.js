import { useContext, useEffect, useRef, useState } from 'react'
import { UIContext } from './ui-context'

export function useUI() {
  return useContext(UIContext)
}

export function scrollToId(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined
    }
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReduced(event.matches)
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])

  return reduced
}

export function useInView(options) {
  const ref = useRef(null)
  const {
    threshold = 0.05,
    rootMargin = '0px 0px -60px 0px',
    root = null,
  } = options || {}
  const [inView, setInView] = useState(
    () =>
      typeof window === 'undefined' ||
      typeof IntersectionObserver === 'undefined' ||
      prefersReducedMotion(),
  )

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return undefined
    const rect = el.getBoundingClientRect()
    if (rect.bottom <= 0 || (rect.top < window.innerHeight && rect.bottom > 0)) {
      setInView(true)
      return undefined
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold, rootMargin, root },
    )
    io.observe(el)

    return () => io.disconnect()
  }, [threshold, rootMargin, root, inView])

  return [ref, inView]
}

export function useMotionReady() {
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let cancelled = false
    let timer = 0

    const begin = () => {
      timer = window.setTimeout(() => {
        if (!cancelled) setReady(true)
      }, 40)
    }

    if (document.body.classList.contains('waai-motion-ready')) {
      begin()
    } else {
      const observer = new MutationObserver(() => {
        if (document.body.classList.contains('waai-motion-ready')) {
          observer.disconnect()
          begin()
        }
      })
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['class'],
      })
      return () => {
        cancelled = true
        observer.disconnect()
        window.clearTimeout(timer)
      }
    }

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  return ready
}

export function useScrolled(threshold = 10) {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [threshold])
  return scrolled
}

export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const onScroll = () => {
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && window.scrollY >= el.offsetTop - 220) current = id
      }
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [ids])
  return active
}

/**
 * Active anchor tracking for in-page tables of contents.
 * Takes the ids array as a string key so callers can rebuild it freely.
 */
export function useActiveAnchors(ids) {
  const key = Array.isArray(ids) ? ids.join('|') : ''
  const [active, setActive] = useState((Array.isArray(ids) && ids[0]) || '')

  useEffect(() => {
    const list = key ? key.split('|') : []
    const elements = list
      .map((id) => document.getElementById(id))
      .filter(Boolean)
    if (!elements.length || typeof IntersectionObserver === 'undefined') {
      return undefined
    }

    const visible = new Map()
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top)
          } else {
            visible.delete(entry.target.id)
          }
        })
        if (!visible.size) return
        const [top] = Array.from(visible.entries()).sort(
          (a, b) => a[1] - b[1],
        )
        setActive(top[0])
      },
      { rootMargin: '-15% 0px -70% 0px', threshold: 0 },
    )

    elements.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [key])

  return active
}

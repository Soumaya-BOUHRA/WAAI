import { useCallback, useEffect, useRef, useState } from 'react'
import { UIContext } from './ui-context'
import {
  prefersReducedMotion,
  useInView,
  useReducedMotion,
} from './ui-hooks'

export function UIProvider({ children }) {
  const [toast, setToast] = useState(null)
  const [modal, setModal] = useState(null)
  const timer = useRef(null)

  const notify = useCallback((msg) => {
    if (timer.current) window.clearTimeout(timer.current)
    setToast({ msg, id: Date.now() })
    timer.current = window.setTimeout(() => setToast(null), 4200)
  }, [])

  const openModal = useCallback((data) => setModal(data), [])
  const closeModal = useCallback(() => setModal(null), [])

  useEffect(() => () => timer.current && window.clearTimeout(timer.current), [])

  return (
    <UIContext.Provider
      value={{ toast, notify, modal, openModal, closeModal }}
    >
      {children}
    </UIContext.Provider>
  )
}

export function Reveal({
  as: Tag = 'div',
  className = '',
  delay = 0,
  variant = 'up',
  style,
  children,
  ...rest
}) {
  return (
    <Tag
      className={`reveal ${className}`.trim()}
      data-reveal={variant}
      data-reveal-delay={delay ? String(delay) : undefined}
      style={{ '--reveal-delay': `${delay}ms`, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

const COUNTER_OPTS = { threshold: 0.5 }

export function Counter({
  to,
  prefix = '',
  suffix = '',
  duration = 1400,
  decimals = 0,
}) {
  const target = Number(to)
  const safeTarget = Number.isFinite(target) ? target : 0
  const reduced = useReducedMotion()
  const [ref, inView] = useInView(COUNTER_OPTS)
  const [value, setValue] = useState(() =>
    prefersReducedMotion() ? safeTarget : 0,
  )

  useEffect(() => {
    if (reduced || !inView) return undefined

    let raf = 0
    const start = performance.now()
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      const next = safeTarget * eased
      setValue(decimals ? Number(next.toFixed(decimals)) : Math.floor(next))
      if (p < 1) raf = requestAnimationFrame(tick)
      else setValue(safeTarget)
    }
    raf = requestAnimationFrame(tick)
    const fallback = window.setTimeout(
      () => setValue(safeTarget),
      duration + 500,
    )
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(fallback)
    }
  }, [inView, safeTarget, duration, decimals, reduced])

  const shown = reduced ? safeTarget : value
  const formatted = decimals
    ? shown.toLocaleString('fr-FR', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : shown.toLocaleString('fr-FR')

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  )
}

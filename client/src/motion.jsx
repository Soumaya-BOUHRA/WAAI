import { useEffect, useMemo, useState } from 'react'
import { MotionContext } from './motion-hooks'
import {
  motionDisabledByParam,
  motionSupported,
  prefersReducedMotion,
} from './motion-utils'

function inViewport(element, height) {
  const rect = element.getBoundingClientRect()
  return rect.top < height && rect.bottom > 0
}

function setRevealDelay(element) {
  const raw = element.getAttribute('data-reveal-delay')
  if (raw === null || raw === '') return
  const value = Number(raw)
  if (Number.isFinite(value)) {
    element.style.setProperty('--reveal-delay', `${value}ms`)
  }
}

const REVEAL_DURATION = 450
const REVEAL_SLACK = 80

/**
 * Apply `will-change` only for the duration of the reveal, then drop it.
 * This keeps long lists of off-screen cards from holding compositor
 * layers while they wait.
 */
function revealElement(element) {
  const raw = element.getAttribute('data-reveal-delay')
  const delay = Number(raw) || 0
  element.style.willChange = 'opacity, transform'
  element.setAttribute('data-revealed', 'true')
  window.setTimeout(() => {
    element.style.willChange = ''
  }, REVEAL_DURATION + delay + REVEAL_SLACK)
}

/**
 * Single shared reveal mechanism for the whole application.
 *
 * - observes every [data-reveal] with one IntersectionObserver;
 * - marks elements already in the viewport as revealed before the
 *   `waai-motion-ready` class is applied, so first paint is never delayed;
 * - catches dynamically inserted content with a MutationObserver;
 * - supports data-reveal-delay and data-reveal-group cascade.
 */
export function MotionProvider({ children, active = true }) {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  const [paramOff] = useState(motionDisabledByParam)
  const globallyDisabled = reduced || paramOff || !motionSupported()
  const enabled = active && !globallyDisabled

  useEffect(() => {
    if (typeof window === 'undefined') {
      return undefined
    }
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = (event) => setReduced(event.matches)
    query.addEventListener?.('change', onChange)
    return () => query.removeEventListener?.('change', onChange)
  }, [])

  // Pause decorative/loader/skeleton animations while the tab is hidden.
  useEffect(() => {
    if (typeof document === 'undefined') return undefined
    const root = document.documentElement
    const sync = () => {
      root.classList.toggle('waai-motion-paused', document.hidden)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      root.classList.remove('waai-motion-paused')
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    document.documentElement.classList.toggle('waai-motion-off', globallyDisabled)

    if (globallyDisabled) {
      document.body.classList.remove('waai-motion-ready')
      document.querySelectorAll('[data-reveal]').forEach((element) => {
        element.setAttribute('data-revealed', 'true')
        element.style.willChange = ''
      })
      return undefined
    }

    if (!active) {
      document.body.classList.remove('waai-motion-ready')
      return undefined
    }

    const viewportHeight = window.innerHeight || document.documentElement.clientHeight

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          revealElement(entry.target)
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -8% 0px' },
    )

    const prepare = (element) => {
      setRevealDelay(element)
      if (element.getAttribute('data-revealed') === 'true') return

      // Elements marked `data-reveal-onload` are above the fold but still
      // deserve their entrance cascade (hero). They are revealed on the next
      // frame after `waai-motion-ready`, never pre-revealed. Everything else
      // already visible is shown immediately so first paint is never delayed.
      const onload = element.hasAttribute('data-reveal-onload')
      if (!onload && inViewport(element, viewportHeight)) {
        element.setAttribute('data-revealed', 'true')
        return
      }
      observer.observe(element)
    }

    const cascade = (group) => {
      let index = 0
      Array.from(group.children).forEach((child) => {
        if (!child.hasAttribute('data-reveal')) return
        if (!child.hasAttribute('data-reveal-delay')) {
          child.style.setProperty('--reveal-delay', `${index * 60}ms`)
        }
        index += 1
      })
    }

    const scan = (scope) => {
      if (scope.matches?.('[data-reveal-group]')) cascade(scope)
      scope.querySelectorAll('[data-reveal-group]').forEach(cascade)
      scope.querySelectorAll('[data-reveal]').forEach(prepare)
      if (scope.matches?.('[data-reveal]')) prepare(scope)
    }

    scan(document)

    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return
          scan(node)
        })
      })
    })
    mutationObserver.observe(document.body, { childList: true, subtree: true })

    const frame = window.requestAnimationFrame(() => {
      document.body.classList.add('waai-motion-ready')
    })

    return () => {
      window.cancelAnimationFrame(frame)
      mutationObserver.disconnect()
      observer.disconnect()
      document.body.classList.remove('waai-motion-ready')
    }
  }, [active, globallyDisabled])

  const value = useMemo(
    () => ({ enabled, reduced: reduced || !enabled }),
    [enabled, reduced],
  )

  return (
    <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
  )
}

import { useEffect } from 'react'
import { flushSync } from 'react-dom'
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router-dom'
import { motionDisabledByParam, prefersReducedMotion } from './motion-utils'

function AnchorScroll() {
  const location = useLocation()

  useEffect(() => {
    const scroll = () => {
      if (location.hash) {
        const id = decodeURIComponent(location.hash.slice(1))
        const el = document.getElementById(id)
        if (el) {
          el.scrollIntoView({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'start',
          })
          return
        }
      }
      window.scrollTo(0, 0)
    }

    const frame = window.requestAnimationFrame(scroll)
    return () => window.cancelAnimationFrame(frame)
  }, [location.pathname, location.search, location.hash])

  return null
}

function supportsViewTransition() {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function'
  )
}

/**
 * Route changes are cross-faded with the View Transitions API when the
 * browser supports it; otherwise the `.page-view` CSS animation applies.
 *
 * We intercept same-origin link clicks in the capture phase and call
 * `navigate` ourselves inside `startViewTransition`. `preventDefault()` is
 * enough to stop React Router's internal handler (it runs after this one and
 * checks `defaultPrevented`), while other click handlers still run normally.
 */
function ViewTransitionLinks() {
  const navigate = useNavigate()

  useEffect(() => {
    const root = document.documentElement
    if (!supportsViewTransition()) {
      root.classList.remove('waai-vt-supported')
      return undefined
    }
    root.classList.add('waai-vt-supported')

    const onClick = (event) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const anchor =
        event.target instanceof Element
          ? event.target.closest('a[href]')
          : null
      if (!anchor) return
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return
      if (anchor.dataset.noViewTransition !== undefined) return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search
      ) {
        return
      }
      if (prefersReducedMotion() || motionDisabledByParam()) return

      event.preventDefault()
      document.startViewTransition(() => {
        flushSync(() => {
          navigate(`${url.pathname}${url.search}${url.hash}`)
        })
      })
    }

    document.addEventListener('click', onClick, true)
    return () => {
      document.removeEventListener('click', onClick, true)
      root.classList.remove('waai-vt-supported')
    }
  }, [navigate])

  return null
}

export function RouterProvider({ children }) {
  return (
    <BrowserRouter>
      <AnchorScroll />
      <ViewTransitionLinks />
      {children}
    </BrowserRouter>
  )
}

export { Link }

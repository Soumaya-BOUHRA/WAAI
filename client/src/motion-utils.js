export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function motionDisabledByParam() {
  if (typeof window === 'undefined') return true
  try {
    const params = new URLSearchParams(window.location.search)
    return params.get('motion') === 'off'
  } catch {
    return false
  }
}

export function motionSupported() {
  return (
    typeof IntersectionObserver !== 'undefined' &&
    typeof MutationObserver !== 'undefined'
  )
}

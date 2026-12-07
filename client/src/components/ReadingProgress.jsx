import { useEffect, useRef, useState } from 'react'

function nativeScrollTimeline() {
  return (
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('animation-timeline: scroll()')
  )
}

/**
 * Thin progress bar pinned to the top of the page.
 *
 * Uses a scroll-driven CSS animation where available and a
 * requestAnimationFrame fallback otherwise. Both write `--p` so the bar
 * stays correct when the animation is paused or disabled.
 */
export default function ReadingProgress() {
  const barRef = useRef(null)
  const [native] = useState(nativeScrollTimeline)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      barRef.current?.style.setProperty('--p', String(progress))
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div
      className={`reading-progress${native ? ' is-native' : ''}`}
      aria-hidden="true"
    >
      <i ref={barRef} />
    </div>
  )
}

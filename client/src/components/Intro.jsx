import { useCallback, useEffect, useRef, useState } from 'react'
import { LOGO_URL } from '../data'

const PARTICLES = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']

export default function Intro({ onDone }) {
  const [leaving, setLeaving] = useState(false)
  const doneRef = useRef(onDone)
  const finishedRef = useRef(false)
  const exitTimer = useRef(0)

  useEffect(() => {
    doneRef.current = onDone
  }, [onDone])

  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    setLeaving(true)
    exitTimer.current = window.setTimeout(() => doneRef.current?.(), 540)
  }, [])

  useEffect(() => {
    const auto = window.setTimeout(finish, 2100)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') finish()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.clearTimeout(auto)
      window.clearTimeout(exitTimer.current)
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previousOverflow
    }
  }, [finish])

  return (
    <div
      className={`intro ${leaving ? 'leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Chargement de WAAI — وعي"
    >
      <div className="intro-bg" aria-hidden="true">
        <div className="intro-pattern" />
        <div className="intro-glow intro-glow-teal" />
        <div className="intro-glow intro-glow-red" />
        {PARTICLES.map((p) => (
          <span key={p} className={`intro-particle ${p}`} />
        ))}
      </div>

      <div className="intro-content">
        <div className="intro-medallion">
          <div className="intro-logo">
            <img src={LOGO_URL} alt="WAAI وعي" />
          </div>
        </div>

        <div className="intro-brand">
          <span className="intro-name">
            WA<i>A</i>I
          </span>
          <span className="intro-ar">وعي</span>
        </div>

        <p className="intro-slogan">
          اللقاح الفعّال هو <b>وعي</b> الناس!
        </p>
        <p className="intro-sub">WAAI — Conscience Maroc</p>

        <div className="intro-bar">
          <i />
        </div>
      </div>

      <button type="button" className="intro-skip" onClick={finish}>
        Passer
      </button>
    </div>
  )
}

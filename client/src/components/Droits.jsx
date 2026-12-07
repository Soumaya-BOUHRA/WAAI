import { useState } from 'react'
import { cnieSteps, droits } from '../data'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import Icon from './Icon'

export default function Droits() {
  const { notify } = useUI()
  const [open, setOpen] = useState(null)
  const [checked, setChecked] = useState(() => cnieSteps.map(() => false))

  const toggle = (i) =>
    setChecked((prev) => {
      const next = [...prev]
      next[i] = !next[i]
      if (next.every(Boolean)) {
        notify(
          'Bravo ! Ton dossier CNIE est complet. Présente-toi le jour du RDV avec les originaux.',
        )
      }
      return next
    })

  const done = checked.filter(Boolean).length

  return (
    <Reveal id="droits" className="droits" delay={120}>
      <div className="kicker">06 • Droits & Démarches</div>
      <h2 className="droits-title">
        Tes droits, <span>en pratique</span>
      </h2>

      <div className="acc-list">
        {droits.map((d, i) => (
          <div className={`acc ${open === i ? 'open' : ''}`} key={d.t}>
            <button
              className="acc-head"
              onClick={() => setOpen(open === i ? null : i)}
            >
              <span className="acc-title">
                <Icon name={d.icon} size={18} /> {d.t}
              </span>
              <span className="acc-plus">
                <Icon name={open === i ? 'minus' : 'plus'} size={18} />
              </span>
            </button>
            <div className="acc-body">
              {d.b}
              <br />
              <button
                className="btn btn-white dl-btn"
                onClick={() =>
                  notify(
                    'Fiche pratique téléchargée (démo) — version FR + Arabe.',
                  )
                }
              >
                <Icon name="download" size={15} /> Télécharger la fiche
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="form-card checklist-card">
        <b className="form-title">
          <Icon name="check" size={16} /> Checklist : Ma première CNIE /
          Renouvellement
        </b>
        <div className="steps">
          {cnieSteps.map((step, i) => (
            <label
              className={`step ${checked[i] ? 'done' : ''}`}
              key={step}
            >
              <input
                type="checkbox"
                checked={checked[i]}
                onChange={() => toggle(i)}
              />
              {step}
            </label>
          ))}
        </div>
        <p className="step-progress">
          {done} / {cnieSteps.length} étapes complétées
          {done === cnieSteps.length ? ' — Dossier prêt !' : ''}
        </p>
      </div>
    </Reveal>
  )
}

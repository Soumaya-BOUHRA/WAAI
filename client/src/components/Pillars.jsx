import { useState } from 'react'
import { pillars } from '../data'
import { Reveal } from '../ui'
import { scrollToId, useUI } from '../ui-hooks'
import Icon from './Icon'

export default function Pillars() {
  const [selected, setSelected] = useState('institutions')
  const { notify } = useUI()

  return (
    <section className="section pillars-section">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">Les 5 missions de WAAI</div>
          <h2>
            Pourquoi <span>WAAI ?</span>
          </h2>
          <p>Clique sur une mission pour explorer son contenu.</p>
        </div>
        <button
          className="btn btn-navy"
          onClick={() =>
            notify(
              'Parcours débutant activé : 7 jours pour comprendre le Maroc, 5 min / jour.',
            )
          }
        >
          <Icon name="play" size={15} /> Parcours 7 jours — Gratuit
        </button>
      </Reveal>

      <div className="pillars">
        {pillars.map((p, i) => (
          <Reveal
            key={p.id}
            delay={i * 70}
            className={`pillar ${selected === p.id ? 'sel' : ''}`}
            onClick={() => {
              setSelected(p.id)
              setTimeout(() => scrollToId(p.id), 200)
            }}
          >
            <div className="ic" style={{ background: p.color }}>
              <Icon name={p.icon} size={24} />
            </div>
            <h3>{p.title}</h3>
            <p>{p.desc}</p>
            <small>Explorer →</small>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

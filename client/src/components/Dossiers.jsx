import { useMemo, useState } from 'react'
import { dossiers } from '../data'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import Icon from './Icon'

const cats = [
  { key: 'all', label: 'Tous' },
  { key: 'societe', label: 'Société' },
  { key: 'eco', label: 'Économie' },
  { key: 'inst', label: 'Institutions' },
]

export default function Dossiers({ query }) {
  const [cat, setCat] = useState('all')
  const { openModal } = useUI()

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return dossiers.filter((d) => {
      const okCat = cat === 'all' || d.cat === cat
      const okQuery =
        !q ||
        `${d.title} ${d.desc} ${d.tag} ${d.big} ${d.icon}`
          .toLowerCase()
          .includes(q)
      return okCat && okQuery
    })
  }, [cat, query])

  const open = (d) =>
    openModal({
      title: d.big.replace('\n', ' '),
      ar: 'Dossier WAAI — Expliqué simplement',
      body: (
        <>
          <b>L’essentiel en 1 minute :</b> Ce dossier présente les faits, les
          données disponibles avec leurs sources, les différents points de vue
          d’experts et ce que cela change pour ta vie quotidienne.
          <br />
          <br />
          <b>Dans ce dossier :</b>
          <br />• Les chiffres clés visualisés
          <br />• Ce que dit la loi / le programme officiel
          <br />• Idées reçues vs réalité (fact-check)
          <br />• Que peux-tu faire concrètement ?
          <br />
          <br />
          <i>
            Version démo — le dossier complet contient graphiques, audio Arabe
            et quiz de compréhension.
          </i>
        </>
      ),
    })

  return (
    <section className="section" id="dossiers">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">03 • Dossiers du moment</div>
          <h2>
            Les enjeux, <span>expliqués simplement</span>
          </h2>
        </div>
        <div className="filters">
          {cats.map((c) => (
            <button
              key={c.key}
              className={cat === c.key ? 'on' : ''}
              onClick={() => setCat(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </Reveal>

      <div className="dossiers">
        {shown.map((d, i) => (
          <Reveal
            as="article"
            key={d.title}
            delay={(i % 4) * 120}
            className={`dossier${i === 0 ? ' is-feature' : ''}`}
          >
            <div className="d-img" style={{ background: d.grad }}>
              <span>
                <Icon name={d.icon} size={14} /> {d.tag}
              </span>
              <b>
                {d.big.split('\n').map((line, idx) => (
                  <span key={idx}>
                    {line}
                    {idx === 0 && <br />}
                  </span>
                ))}
              </b>
            </div>
            <div className="d-body">
              <h3>{d.title}</h3>
              <p>{d.desc}</p>
              <button onClick={() => open(d)}>Lire le dossier →</button>
            </div>
          </Reveal>
        ))}
      </div>

      {!shown.length && (
        <p className="empty-note center">
          Aucun dossier trouvé. Essaie “AMO”, “Eau” ou “Emploi”.
        </p>
      )}
    </section>
  )
}

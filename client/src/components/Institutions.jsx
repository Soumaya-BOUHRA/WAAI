import { institutions } from '../data'
import { Reveal, useUI } from '../ui'
import Icon from './Icon'

export default function Institutions() {
  const { openModal } = useUI()

  return (
    <section className="section" id="institutions">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">01 • Institutions</div>
          <h2>
            Qui fait <span>quoi</span> au Maroc ?
          </h2>
          <p>
            Des fiches pédagogiques. Chaque contenu indique son statut de
            vérification et ses sources.
          </p>
        </div>
        <span className="badge b-tromp method-badge">
          <Icon name="alert" size={14} /> Contenu en cours de vérification
        </span>
      </Reveal>

      <div className="inst-grid">
        {institutions.map((it, i) => (
          <Reveal
            key={it.name}
            delay={(i % 3) * 90}
            className="inst"
            onClick={() =>
              openModal({
                title: it.name,
                ar: it.ar,
                body: (
                  <>
                    <p>{it.desc}</p>
                    <br />
                    <span dangerouslySetInnerHTML={{ __html: it.detail }} />
                    <br />
                    <br />
                    <span className="badge b-tromp method-badge">
                      <Icon name="alert" size={14} /> Contenu en cours de
                      vérification
                    </span>{' '}
                    <span className="chip">Sources indiquées dans la fiche</span>{' '}
                    <span className="chip">Lecture 3 min</span>{' '}
                    <span className="chip">Audio Arabe disponible</span>
                  </>
                ),
              })
            }
          >
            <div className="inst-icon">
              <Icon name={it.icon} size={26} />
            </div>
            <h3>{it.name}</h3>
            <div className="ar">{it.ar}</div>
            <p>{it.desc}</p>
            <div className="chips">
              {it.chips.map((c) => (
                <span className="chip" key={c}>
                  {c}
                </span>
              ))}
            </div>
            <button className="inst-btn">Comprendre en 3 minutes →</button>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

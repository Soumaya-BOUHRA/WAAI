import { useState } from 'react'
import { initCategories, initialInits } from '../data'
import { Reveal } from '../ui'
import { scrollToId, useUI } from '../ui-hooks'
import Icon from './Icon'

export default function Initiatives() {
  const { notify } = useUI()
  const [inits, setInits] = useState(initialInits)
  const [title, setTitle] = useState('')
  const [city, setCity] = useState('')
  const [cat, setCat] = useState(initCategories[0])
  const [voted, setVoted] = useState(null)

  const like = (i) =>
    setInits((prev) =>
      prev.map((it, idx) =>
        idx === i ? { ...it, likes: it.likes + 1 } : it,
      ),
    )

  const join = (i) => {
    setInits((prev) =>
      prev.map((it, idx) =>
        idx === i ? { ...it, people: it.people + 1 } : it,
      ),
    )
    notify(
      `Bienvenue dans “${inits[i].t}” à ${inits[i].city}. Les infos arrivent par email.`,
    )
  }

  const add = (e) => {
    e.preventDefault()
    const t = title.trim()
    if (t.length < 5) {
      notify('Donne un titre clair à ton initiative (5 caractères min).')
      return
    }
    setInits((prev) => [
      {
        t,
        city: city.trim() || 'Maroc',
        cat,
        desc:
          'Nouvelle initiative citoyenne proposée via WAAI. Rejoins-la pour recevoir les prochaines étapes !',
        people: 1,
        goal: 30,
        likes: 0,
      },
      ...prev,
    ])
    setTitle('')
    setCity('')
    notify(
      'Initiative publiée ! Elle apparaîtra après modération rapide selon la charte WAAI.',
    )
    scrollToId('initiatives')
  }

  return (
    <section className="section" id="initiatives">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">07 • Communauté</div>
          <h2>
            Discuter, proposer, <span>agir près de chez toi</span>
          </h2>
          <p>
            Débats modérés, respectueux et sans affiliation partisane. Charte
            WAAI appliquée.
          </p>
        </div>
      </Reveal>

      <p className="demo-note">
        Exemples de démonstration — les initiatives ne sont pas encore stockées
        en base de données.
      </p>

      <div className="two init-layout">
        <div className="init-grid">
          {inits.map((it, i) => {
            const pct = Math.round((it.people / it.goal) * 100)
            return (
              <Reveal className="init" key={`${it.t}-${i}`} delay={(i % 2) * 120}>
                <div className="init-tags">
                  <span className="chip">{it.cat}</span>
                  <span className="chip chip-red">
                    <Icon name="map-pin" size={12} /> {it.city}
                  </span>
                </div>
                <h3>{it.t}</h3>
                <p>{it.desc}</p>
                <div className="bar">
                  <i style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
                <small>
                  {it.people} / {it.goal} participants
                </small>
                <div className="init-foot">
                  <button className="like" onClick={() => like(i)}>
                    <Icon name="heart" size={14} /> {it.likes}
                  </button>
                  <button className="join" onClick={() => join(i)}>
                    Je rejoins →
                  </button>
                </div>
              </Reveal>
            )
          })}
        </div>

        <Reveal delay={140} className="form-card">
          <h3 className="form-heading">
            <Icon name="lightbulb" size={18} /> Propose une initiative
          </h3>
          <p className="form-sub">
            Nettoyage, atelier, club de lecture, aide aux démarches…
          </p>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Titre — ex: Atelier fact-check au lycée"
          />
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ville — ex: Agadir, Tanger, Oujda..."
          />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {initCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className="btn btn-red full" onClick={add}>
            Publier mon initiative →
          </button>

          <div className="debate">
            <b>
              <Icon name="message" size={16} /> Débat de la semaine
            </b>
            <p>“Faut-il rendre l’éducation aux médias obligatoire au collège ?”</p>
            <div className="debate-actions">
              <button
                className={`btn ${voted === 'yes' ? 'btn-teal' : 'btn-navy'}`}
                onClick={() => {
                  setVoted('yes')
                  notify(
                    'Vote enregistré. Lis les arguments des deux côtés dans le dossier WAAI.',
                  )
                }}
              >
                Oui
              </button>
              <button
                className="btn btn-white"
                onClick={() => {
                  setVoted('no')
                  notify(
                    'Vote enregistré. Lis les arguments des deux côtés dans le dossier WAAI.',
                  )
                }}
              >
                Non
              </button>
            </div>
            {voted && (
              <p className="debate-msg">
                <Icon name="check" size={13} /> Merci ! Ton vote est enregistré.
              </p>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

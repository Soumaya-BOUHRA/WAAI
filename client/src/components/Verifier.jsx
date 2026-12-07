import { useMemo, useState } from 'react'
import { analysisChecks, claimCategories, facts } from '../data'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import Icon from './Icon'

const DEFAULT_CLAIM =
  "URGENT !!! Partage avant suppression ! On vous cache que l’eau sera coupée partout au Maroc demain, 100% confirmé par un ami !!!"

function analyze(text) {
  let score = 15
  const signals = []
  analysisChecks.forEach(({ re, msg, good }) => {
    if (re.test(text)) {
      if (good) {
        score -= 18
        signals.push({ good: true, msg })
      } else {
        score += 22
        signals.push({ good: false, msg })
      }
    }
  })
  if (!/http|ma\b|source|communiqué/i.test(text)) {
    score += 15
    signals.push({
      good: false,
      msg: 'Aucun lien, aucun communiqué officiel cité',
    })
  }
  score = Math.max(5, Math.min(97, score))
  return { score, signals }
}

const factFilters = [
  { key: 'all', label: 'Tous', dot: '' },
  { key: 'FAUX', label: 'Faux', dot: 'red' },
  { key: 'VRAI', label: 'Vrai', dot: 'green' },
  { key: 'TROMPEUR', label: 'Trompeur', dot: 'orange' },
]

export default function Verifier() {
  const { notify } = useUI()
  const [claim, setClaim] = useState(DEFAULT_CLAIM)
  const [cat, setCat] = useState(claimCategories[0])
  const [result, setResult] = useState(null)
  const [filter, setFilter] = useState('all')

  const shownFacts = useMemo(
    () => facts.filter((f) => filter === 'all' || f.v === filter),
    [filter],
  )

  const run = () => {
    if (claim.trim().length < 8) {
      notify('Colle un texte plus long pour l’analyse.')
      return
    }
    setResult(analyze(claim))
  }

  const level = result
    ? result.score > 65
      ? { cls: 'high', label: `Risque élevé — ${result.score}/100` }
      : result.score > 38
        ? { cls: 'mid', label: `À vérifier — ${result.score}/100` }
        : { cls: 'low', label: `Plutôt fiable — ${result.score}/100` }
    : null

  return (
    <section className="section" id="verifier">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">02 • Labo de vérification</div>
          <h2>
            Vérifie avant de <span>partager</span>
          </h2>
          <p>
            Colle un message reçu sur WhatsApp ou un titre vu sur les réseaux.
            WAAI analyse les signaux d’alerte.
          </p>
        </div>
        <span className="badge b-vrai method-badge">
          MÉTHODE WAAI EN 4 ÉTAPES
        </span>
      </Reveal>

      <div className="two">
        <Reveal className="panel">
          <h3>
            <Icon name="flask" size={22} /> Analyseur WAAI{' '}
            <span className="teal2">— تحقق</span>
          </h3>
          <p>
            Exemple à tester : “URGENT !!! On vous cache la vérité, partage
            avant suppression, 100% vrai !!!”
          </p>
          <textarea
            rows={4}
            value={claim}
            onChange={(e) => setClaim(e.target.value)}
            placeholder="Colle ici le texte, le titre ou la rumeur à vérifier..."
          />
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {claimCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <button className="btn btn-teal analyze-btn" onClick={run}>
            Analyser avec WAAI →
          </button>

          <div className="risk-row">
            <span>Indice de risque</span>
            <span>{level ? level.label : 'En attente…'}</span>
          </div>
          <div className="gauge">
            <i
              className={level ? level.cls : ''}
              style={{ width: `${result ? result.score : 12}%` }}
            />
          </div>

          <div className={`result ${result ? 'show' : ''}`}>
            <h4>
              {result
                ? result.score > 65
                  ? 'Ne partage pas en l’état'
                  : result.score > 38
                    ? 'Douteux — vérification nécessaire'
                    : 'Signaux plutôt rassurants'
                : ''}
            </h4>
            <p>
              {result
                ? result.score > 65
                  ? 'Plusieurs techniques classiques de désinformation sont présentes. Cherche la source officielle avant tout partage.'
                  : 'Applique la méthode WAAI : Source ? Date ? Preuve ? Autre média fiable en parle ?'
                : ''}
            </p>
            {result && (
              <ul className="checklist">
                {result.signals.map((s) => (
                  <li key={s.msg} className={s.good ? 'ok' : 'warn'}>
                    <Icon name={s.good ? 'check' : 'alert'} size={14} /> {s.msg}
                  </li>
                ))}
                <li className="method-line">
                  <Icon name="compass" size={14} /> Méthode WAAI : 1) Source 2)
                  Date 3) Preuve 4) Recoupement
                </li>
              </ul>
            )}
            <button
              className="btn btn-white result-btn"
              onClick={() =>
                notify(
                  'Signalement envoyé à l’équipe WAAI. Réponse sous 24h avec sources. Merci !',
                )
              }
            >
              Demander une vérification humaine
            </button>
          </div>
        </Reveal>

        <Reveal delay={120}>
          <div className="filters">
            {factFilters.map((f) => (
              <button
                key={f.key}
                className={filter === f.key ? 'on' : ''}
                onClick={() => setFilter(f.key)}
              >
                {f.dot && <span className={`dot ${f.dot}`} />}
                {f.label}
              </button>
            ))}
          </div>
          <div>
            {shownFacts.map((f, i) => (
              <Reveal
                as="div"
                className="fact"
                key={f.t}
                delay={(i % 4) * 120}
              >
                <div className="fact-top">
                  <h4>{f.t}</h4>
                  <span className={`badge ${f.cls}`}>{f.v}</span>
                </div>
                <p>{f.p}</p>
                <p className="fact-src">
                  <Icon name="link" size={13} /> Source : {f.src}
                </p>
              </Reveal>
            ))}
            {!shownFacts.length && (
              <p className="empty-note">Aucun résultat.</p>
            )}
          </div>
          <p className="demo-note">
            Exemples pédagogiques de démonstration. Vérifie toujours la source
            originale.
          </p>
          <button
            className="btn btn-white full"
            onClick={() =>
              notify(
                'La liste complète des vérifications sera disponible prochainement.',
              )
            }
          >
            Voir tous les fact-checks →
          </button>
        </Reveal>
      </div>
    </section>
  )
}

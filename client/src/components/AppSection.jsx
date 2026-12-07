import { useState } from 'react'
import { LOGO_URL } from '../data'
import { Reveal } from '../ui'
import { scrollToId, useUI } from '../ui-hooks'
import Icon from './Icon'

export default function AppSection() {
  const { notify } = useUI()
  const [tab, setTab] = useState('home')

  return (
    <section className="section">
      <Reveal className="appsec">
        <div className="app-copy">
          <div className="kicker teal2">WAAI partout • Web & Mobile</div>
          <h2>
            Ton compagnon citoyen,
            <br />
            dans ta poche.
          </h2>
          <p>
            Même expérience sur ordinateur et téléphone : fiches courtes, audio
            en Arabe, mode hors-ligne pour les démarches, alertes fact-check
            dans ta région.
          </p>
          <ul className="app-list">
            <li>
              <Icon name="volume" size={16} /> Audio 3 minutes en Arabe pour
              chaque dossier
            </li>
            <li>
              <Icon name="alert" size={16} /> Notifications “Rumeur virale près
              de chez toi”
            </li>
            <li>
              <Icon name="book-open" size={16} /> Cartes de révision pour
              étudiants & enseignants
            </li>
          </ul>
          <div className="stores">
            <button
              className="store"
              onClick={() =>
                notify(
                  'Version Android : bientôt sur Google Play. Tu es sur la liste !',
                )
              }
            >
              <Icon name="play" size={16} /> Google Play
            </button>
            <button
              className="store"
              onClick={() =>
                notify(
                  'Version iPhone : bientôt sur App Store. Tu es sur la liste !',
                )
              }
            >
              <Icon name="apple" size={16} /> App Store
            </button>
            <button
              className="store store-red"
              onClick={() => scrollToId('accueil')}
            >
              Utiliser la version Web
            </button>
          </div>
        </div>

        <div className="phone">
          <div className="screen">
            <div className="screen-head">
              <b>
                WAAI <span>وعي</span>
              </b>
              <span className="alert-pill">● 3 alertes</span>
            </div>
            <div className="screen-body">
              {tab === 'home' && (
                <>
                  <div className="mini-card mini-hero">
                    <b>اللقاح الفعال هو وعي الناس</b>
                    <p>
                      Ta dose du jour : La Commune, expliquée en 3 min audio
                      Arabe.
                    </p>
                    <button
                      className="btn btn-teal mini-btn"
                      onClick={() =>
                        notify('Lecture audio Arabe (démo) — 3 minutes')
                      }
                    >
                      <Icon name="play" size={14} /> Écouter
                    </button>
                  </div>
                  <div className="mini-card">
                    <span className="badge b-faux">FAUX</span>
                    <b className="mini-title">“Coupure d’eau partout demain”</b>
                    <p className="mini-sub">Démenti ONEE — ne partage pas.</p>
                  </div>
                  <div className="mini-card">
                    <b className="mini-title">
                      <Icon name="landmark" size={15} /> Institution du jour
                    </b>
                    <p className="mini-sub">
                      Le Parlement vote les lois et le budget.{' '}
                      <b className="red">Lire en 2 min →</b>
                    </p>
                  </div>
                  <div className="mini-card">
                    <b className="mini-title">
                      <Icon name="check" size={15} /> Ma checklist CNIE
                    </b>
                    <p className="mini-sub">
                      3 / 5 étapes — continue comme ça !
                    </p>
                  </div>
                </>
              )}

              {tab === 'check' && (
                <>
                  <div className="mini-card">
                    <b className="mini-title">
                      <Icon name="search" size={15} /> Vérifier un message
                    </b>
                    <textarea
                      className="mini-textarea"
                      rows={3}
                      placeholder="Colle le message WhatsApp..."
                    />
                    <button
                      className="btn btn-red mini-btn full"
                      onClick={() => {
                        notify(
                          'Analyse mobile : risque élevé détecté. Voir le détail sur le site.',
                        )
                        scrollToId('verifier')
                      }}
                    >
                      Analyser
                    </button>
                  </div>
                  <div className="mini-card">
                    <b className="mini-title">Alertes près de chez toi</b>
                    <p className="mini-sub line">
                      <span className="dot red" /> Fausse coupure d’eau —
                      Casablanca
                      <br />
                      <span className="dot orange" /> Photo pain trompeuse —
                      Nationale
                      <br />
                      <span className="dot green" /> AMO via RSU confirmé — CNSS
                    </p>
                  </div>
                </>
              )}

              {tab === 'quiz' && (
                <>
                  <div className="mini-card mini-center">
                    <div className="mini-emoji">
                      <Icon name="brain" size={36} />
                    </div>
                    <b className="mini-title">Quiz du jour</b>
                    <p className="mini-sub">
                      “100% vrai, partage avant suppression” — vrai réflexe ou
                      piège ?
                    </p>
                    <button
                      className="btn btn-navy mini-btn full"
                      onClick={() => scrollToId('quiz')}
                    >
                      Jouer (5 questions)
                    </button>
                  </div>
                  <div className="mini-card">
                    <b className="mini-title">
                      <Icon name="trophy" size={15} /> Ton niveau
                    </b>
                    <p className="mini-sub">
                      Citoyen Vigilant — Niveau 3
                      <br />
                      <Icon name="star" size={12} />
                      <Icon name="star" size={12} />
                      <Icon name="star" size={12} /> &nbsp;•&nbsp; Série : 4
                      jours
                    </p>
                  </div>
                </>
              )}
            </div>
            <div className="phone-tabs">
              <button
                className={tab === 'home' ? 'on' : ''}
                onClick={() => setTab('home')}
              >
                <Icon name="house" size={14} /> Accueil
              </button>
              <button
                className={tab === 'check' ? 'on' : ''}
                onClick={() => setTab('check')}
              >
                <Icon name="search" size={14} /> Vérif
              </button>
              <button
                className={tab === 'quiz' ? 'on' : ''}
                onClick={() => setTab('quiz')}
              >
                <Icon name="brain" size={14} /> Quiz
              </button>
            </div>
          </div>
        </div>

        <span className="app-glow" aria-hidden="true" />
        <img className="app-logo" src={LOGO_URL} alt="" aria-hidden="true" />
      </Reveal>
    </section>
  )
}

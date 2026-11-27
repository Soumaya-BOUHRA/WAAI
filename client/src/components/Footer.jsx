import { scrollToId, useUI } from '../ui'

export default function Footer() {
  const { notify } = useUI()

  const link = (id) => (e) => {
    e.preventDefault()
    scrollToId(id)
  }

  return (
    <footer>
      <div className="foot">
        <div>
          <b className="foot-logo">WAAI وعي</b>
          <p>
            Plateforme marocaine indépendante d’éducation citoyenne. Nous
            expliquons, nous vérifions, nous relions — nous ne faisons campagne
            pour personne.
          </p>
          <p className="foot-ar">اللقاح الفعّال هو وعي الناس</p>
        </div>
        <div>
          <b>Explorer</b>
          <br />
          <a href="#institutions" onClick={link('institutions')}>
            Institutions
          </a>
          <br />
          <a href="#verifier" onClick={link('verifier')}>
            Fact-check
          </a>
          <br />
          <a href="#droits" onClick={link('droits')}>
            Droits & Démarches
          </a>
          <br />
          <a href="#dossiers" onClick={link('dossiers')}>
            Dossiers
          </a>
          <br />
          <a href="#lecons" onClick={link('lecons')}>
            Leçons publiées
          </a>
        </div>
        <div>
          <b>Principes</b>
          <br />
          Neutralité
          <br />
          Sources citées
          <br />
          Correction transparente
          <br />
          Respect du débat
          <br />
          <a href="#methodologie" onClick={link('methodologie')}>
            Méthodologie & transparence
          </a>
        </div>
        <div>
          <b>Contact</b>
          <br />
          bonjour@waai.ma
          <br />
          Rabat • Casablanca • Agadir
          <br />
          <button
            className="btn btn-teal foot-btn"
            onClick={() => notify('Merci ! Notre équipe te répond sous 48h.')}
          >
            Nous écrire
          </button>
        </div>
      </div>
      <p className="foot-legal">
        © 2026 WAAI — Contenu éducatif à but non lucratif. Les sources de chaque
        leçon sont indiquées sur sa fiche. Vérifie toujours la source originale.
      </p>
    </footer>
  )
}

import { Link } from '../router'
import { useUI } from '../ui-hooks'

export default function Footer() {
  const { notify } = useUI()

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
          <p className="foot-ar">اللقاح الفعّال هو وعي الناس !</p>
        </div>
        <div>
          <b>Explorer</b>
          <br />
          <Link to="/institutions">Institutions</Link>
          <br />
          <Link to="/communaute">Communauté</Link>
          <br />
          <Link to="/accueil#verifier">Fact-check</Link>
          <br />
          <Link to="/accueil#droits">Droits &amp; Démarches</Link>
          <br />
          <Link to="/accueil#dossiers">Dossiers</Link>
          <br />
          <Link to="/accueil#lecons">Leçons publiées</Link>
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
          <Link to="/accueil#methodologie">Méthodologie &amp; transparence</Link>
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

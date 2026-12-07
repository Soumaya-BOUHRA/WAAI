import { Reveal } from '../ui'
import Icon from './Icon'

const principles = [
  {
    icon: 'shield',
    title: 'Indépendance éditoriale',
    text: 'WAAI ne reçoit aucune consigne éditoriale d’un parti, d’un gouvernement ou d’un annonceur. Les contenus sont pédagogiques, pas militants.',
  },
  {
    icon: 'search',
    title: 'Vérification en 4 étapes',
    text: 'Source, date, preuve, recoupement. Chaque affirmation importante doit pouvoir être reliée à une source consultable.',
  },
  {
    icon: 'alert',
    title: 'Statut de vérification',
    text: 'Tant qu’une leçon est marquée « needsReview », elle affiche le badge « Contenu en cours de vérification » et ne doit pas être présentée comme validée.',
  },
  {
    icon: 'link',
    title: 'Sources visibles',
    text: 'Chaque leçon indique ses sources et sa date de dernière mise à jour. Une leçon sans source publiée l’affiche clairement.',
  },
  {
    icon: 'refresh',
    title: 'Corrections transparentes',
    text: 'Une erreur signalée est examinée puis corrigée publiquement. Écris à bonjour@waai.ma avec le lien et la correction proposée.',
  },
  {
    icon: 'info',
    title: 'Limites assumées',
    text: 'WAAI est un outil d’éducation citoyenne : ce n’est ni un avis juridique, ni une source officielle. Vérifie toujours le texte original.',
  },
]

const steps = [
  'Identifier la source d’origine',
  'Vérifier la date et le contexte',
  'Chercher une preuve ou un document officiel',
  'Recouper avec au moins une source indépendante',
]

export default function Methodology() {
  return (
    <section className="section" id="methodologie">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">05 • Méthodologie</div>
          <h2>
            Méthodologie et <span>transparence</span>
          </h2>
          <p>
            Comment WAAI vérifie, cite, corrige et rend ses limites visibles.
          </p>
        </div>
      </Reveal>

      <Reveal className="method-trust">
        <span>
          <Icon name="link" size={18} /> Sources citées
        </span>
        <span>
          <Icon name="shield" size={18} /> Aucune affiliation politique
        </span>
        <span>
          <Icon name="globe" size={18} /> Bilingue français / arabe
        </span>
        <span>
          <Icon name="refresh" size={18} /> Corrections visibles
        </span>
      </Reveal>

      <div className="method-grid">
        {principles.map((principle, i) => (
          <Reveal
            key={principle.title}
            delay={(i % 3) * 120}
            className="method-card"
          >
            <span className="method-icon">
              <Icon name={principle.icon} size={22} />
            </span>
            <h3>{principle.title}</h3>
            <p>{principle.text}</p>
          </Reveal>
        ))}
      </div>

      <Reveal className="method-process">
        <b>
          <Icon name="compass" size={18} /> La méthode WAAI en 4 étapes
        </b>
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </Reveal>

      <Reveal className="method-note">
        <Icon name="info" size={18} />
        <p>
          Les chiffres affichés sur la page d’accueil sont lus en direct depuis
          l’API WAAI. Ils ne sont affichés que lorsqu’ils sont suffisamment
          significatifs : aucun chiffre n’est inventé pour remplir la page.
        </p>
      </Reveal>
    </section>
  )
}

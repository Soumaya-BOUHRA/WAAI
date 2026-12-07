import { Link } from '../router'
import { useLang } from '../i18n-hooks'
import { Reveal } from '../ui'
import Icon from './Icon'

const CARDS = [
  {
    n: '01',
    icon: 'landmark',
    titleKey: 'explore.institutions',
    descKey: 'explore.institutionsDesc',
    to: '/institutions',
    accent: 'teal',
  },
  {
    n: '02',
    icon: 'search',
    titleKey: 'explore.verify',
    descKey: 'explore.verifyDesc',
    to: '/accueil#verifier',
    accent: 'red',
  },
  {
    n: '03',
    icon: 'book-open',
    titleKey: 'explore.lessons',
    descKey: 'explore.lessonsDesc',
    to: '/accueil#lecons',
    accent: 'navy',
  },
  {
    n: '04',
    icon: 'brain',
    titleKey: 'explore.quiz',
    descKey: 'explore.quizDesc',
    to: '/accueil#quiz',
    accent: 'sand',
  },
]

export default function ExploreWAAI() {
  const { t } = useLang()

  return (
    <section className="section explore-waai" id="explorer">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">00 • Explorer WAAI</div>
          <h2>
            Par où <span>commencer</span> ?
          </h2>
          <p>Quatre portes d’entrée, un même objectif : comprendre et vérifier.</p>
        </div>
        <Link to="/explorer" className="btn btn-white">
          {t('nav.explore')} <Icon name="arrow-right" size={15} />
        </Link>
      </Reveal>

      <div className="explore-grid">
        {CARDS.map((card, index) => (
          <Reveal key={card.n} delay={index * 120}>
            <Link to={card.to} className={`explore-card accent-${card.accent}`}>
              <span className="explore-num">{card.n}</span>
              <span className="explore-icon" aria-hidden="true">
                <Icon name={card.icon} size={24} />
              </span>
              <h3>{t(card.titleKey)}</h3>
              <p>{t(card.descKey)}</p>
              <span className="explore-action">
                {t('common.discover')} <Icon name="arrow-right" size={15} />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

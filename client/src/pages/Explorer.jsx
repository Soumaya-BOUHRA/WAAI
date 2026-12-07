import { Link } from '../router'
import { useLang } from '../i18n-hooks'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Icon from '../components/Icon'
import { Reveal } from '../ui'

const items = [
  {
    id: 'institutions',
    icon: 'landmark',
    titleKey: 'nav.institutions',
    descKey: 'explorer.institutions',
    to: '/accueil#institutions',
  },
  {
    id: 'lecons',
    icon: 'book-open',
    titleKey: 'nav.lessons',
    descKey: 'explorer.lessons',
    to: '/accueil#lecons',
  },
  {
    id: 'verifier',
    icon: 'search',
    titleKey: 'nav.verify',
    descKey: 'explorer.verify',
    to: '/accueil#verifier',
  },
  {
    id: 'droits',
    icon: 'scale',
    titleKey: 'nav.rights',
    descKey: 'explorer.rights',
    to: '/accueil#droits',
  },
  {
    id: 'quiz',
    icon: 'brain',
    titleKey: 'nav.quiz',
    descKey: 'explorer.quiz',
    to: '/accueil#quiz',
  },
  {
    id: 'initiatives',
    icon: 'users',
    titleKey: 'nav.initiatives',
    descKey: 'explorer.initiatives',
    to: '/accueil#initiatives',
  },
  {
    id: 'methodologie',
    icon: 'shield-check',
    titleKey: 'nav.methodology',
    descKey: 'explorer.methodology',
    to: '/accueil#methodologie',
  },
]

export default function Explorer() {
  const { lang, setLang, t } = useLang()

  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <main className="explorer-page">
        <Reveal as="section" className="explorer-head">
          <Link to="/accueil" className="explorer-back">
            <Icon name="chevron-left" size={16} />
            {t('common.backHome')}
          </Link>
          <h1>{t('explorer.title')}</h1>
          <p>{t('explorer.subtitle')}</p>
        </Reveal>

        <div className="explorer-grid">
          {items.map((item, index) => (
            <Reveal key={item.id} delay={(index % 4) * 120}>
              <Link to={item.to} className="explorer-card">
                <span className="explorer-card-icon" aria-hidden="true">
                  <Icon name={item.icon} size={24} />
                </span>
                <h2>{t(item.titleKey)}</h2>
                <p>{t(item.descKey)}</p>
                <span className="explorer-card-action">
                  {t('common.seeAll')}
                  <Icon name="arrow-right" size={16} />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}

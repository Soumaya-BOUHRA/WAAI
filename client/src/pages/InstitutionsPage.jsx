import { useCallback, useEffect, useState } from 'react'
import { fetchInstitutions } from '../api'
import { useLang } from '../i18n-hooks'
import { Link } from '../router'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Icon from '../components/Icon'
import { Reveal } from '../ui'
import InstitutionCard from '../components/InstitutionCard'
import { pickLocalized } from '../components/institution-utils'
import { VerificationSummary } from '../components/VerificationBadge'

export default function InstitutionsPage() {
  const { lang, setLang, t } = useLang()
  const [state, setState] = useState({ status: 'loading', items: [] })
  const [retryKey, setRetryKey] = useState(0)

  const load = useCallback(() => {
    let alive = true

    fetchInstitutions()
      .then((data) => {
        if (!alive) return
        const items = Array.isArray(data?.institutions) ? data.institutions : []
        setState({ status: items.length ? 'ready' : 'empty', items })
      })
      .catch(() => {
        if (alive) setState({ status: 'error', items: [] })
      })

    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const cleanup = load()
    return cleanup
  }, [load, retryKey])

  useEffect(() => {
    document.title = `${t('inst.title')} — WAAI`
  }, [t])

  const retry = () => {
    setState((current) => ({ ...current, status: 'loading' }))
    setRetryKey((value) => value + 1)
  }

  const topLevel = state.items.filter((item) => !item.parent)
  const childrenOf = (slug) => state.items.filter((item) => item.parent === slug)

  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <main className="institutions-page">
        <Reveal as="section" className="inst-page-head">
          <Link to="/accueil" className="explorer-back">
            <Icon name="chevron-left" size={16} />
            {t('common.backHome')}
          </Link>
          <div className="kicker">01 • Institutions</div>
          <h1>{t('inst.title')}</h1>
          <p>{t('inst.subtitle')}</p>
          <VerificationSummary items={topLevel} className="method-badge" />
        </Reveal>

        {state.status === 'loading' ? (
          <div className="inst-grid" aria-busy="true" aria-live="polite">
            {Array.from({ length: 6 }).map((_, index) => (
              <div className="inst-card inst-skeleton" key={index} />
            ))}
          </div>
        ) : null}

        {state.status === 'error' ? (
          <div className="inst-state">
            <Icon name="alert" size={20} />
            <p>{t('inst.loadError')}</p>
            <button type="button" className="btn btn-navy" onClick={retry}>
              <Icon name="refresh" size={16} /> {t('common.retry')}
            </button>
          </div>
        ) : null}

        {state.status === 'empty' ? (
          <div className="inst-state">
            <Icon name="info" size={20} />
            <p>{t('inst.empty')}</p>
          </div>
        ) : null}

        {state.status === 'ready'
          ? topLevel.map((institution, index) => {
              const children = childrenOf(institution.slug)
              const name = pickLocalized(institution.name, lang)

              return (
                <Reveal
                  as="section"
                  className="inst-group"
                  key={institution.slug}
                  delay={(index % 3) * 120}
                >
                  {children.length ? (
                    <div className="inst-group-head">
                      <h2>{name}</h2>
                      <p>{pickLocalized(institution.tagline, lang)}</p>
                    </div>
                  ) : null}
                  <div className="inst-grid">
                    <InstitutionCard institution={institution} />
                    {children.map((child) => (
                      <InstitutionCard key={child.slug} institution={child} />
                    ))}
                  </div>
                </Reveal>
              )
            })
          : null}

        <Reveal as="section" className="inst-page-note">
          <Icon name="info" size={18} />
          <p>{t('inst.disclaimer')}</p>
        </Reveal>
      </main>
      <Footer />
    </>
  )
}

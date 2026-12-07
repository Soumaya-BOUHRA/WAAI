import { useCallback, useEffect, useState } from 'react'
import { fetchInstitutions } from '../api'
import { useLang } from '../i18n-hooks'
import { Link } from '../router'
import { Reveal } from '../ui'
import Icon from './Icon'
import InstitutionCard from './InstitutionCard'
import InstitutionNetwork from './InstitutionNetwork'
import { VerificationSummary } from './VerificationBadge'

export default function Institutions() {
  const { t } = useLang()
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

  const retry = () => {
    setState((current) => ({ ...current, status: 'loading' }))
    setRetryKey((value) => value + 1)
  }

  const topLevel = state.items.filter((item) => !item.parent)

  return (
    <section className="section" id="institutions">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">01 • Institutions</div>
          <h2>
            Qui fait <span>quoi</span> au Maroc ?
          </h2>
          <p>
            Des fiches pédagogiques, bilingues et sourcées. Chaque contenu indique
            son statut de vérification.
          </p>
        </div>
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

      {state.status === 'ready' ? (
        <div className="inst-grid">
          {topLevel.map((institution, index) => (
            <Reveal key={institution.slug} delay={(index % 3) * 120}>
              <InstitutionCard institution={institution} />
            </Reveal>
          ))}
        </div>
      ) : null}

      {state.status === 'ready' ? (
        <InstitutionNetwork items={topLevel} />
      ) : null}

      <div className="inst-section-foot">
        <Link to="/institutions" className="btn btn-white">
          <Icon name="landmark" size={16} /> {t('inst.all')}
          <Icon name="arrow-right" size={15} />
        </Link>
      </div>
    </section>
  )
}

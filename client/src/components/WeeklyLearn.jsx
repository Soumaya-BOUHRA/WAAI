import { useCallback, useEffect, useState } from 'react'
import { fetchLessons, formatShortDate } from '../api'
import { useLang } from '../i18n-hooks'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import Icon from './Icon'
import LessonBody from './LessonBody'
import { pickLocalized } from './institution-utils'

const CATEGORY_LABELS = {
  institutions: 'Institutions',
  droits: 'Droits & libertés',
  economie: 'Économie',
  societe: 'Société',
  medias: 'Éducation aux médias',
  methode: 'Méthode',
}

function readingMinutes(lesson) {
  const words = (lesson?.body?.fr || lesson?.body?.ar || '').trim().split(/\s+/).length
  return Math.max(1, Math.round(words / 200))
}

export default function WeeklyLearn() {
  const { lang, t } = useLang()
  const { openModal } = useUI()
  const [state, setState] = useState({ status: 'loading', items: [] })
  const [retryKey, setRetryKey] = useState(0)

  const load = useCallback(() => {
    let alive = true

    fetchLessons({ limit: 12 })
      .then((data) => {
        if (!alive) return
        const items = Array.isArray(data?.lessons) ? data.lessons.slice(0, 3) : []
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

  const open = (lesson) => {
    openModal({
      title: pickLocalized(lesson.title, lang),
      ar: lang !== 'ar' ? pickLocalized(lesson.title, 'ar') : '',
      body: <LessonBody lesson={lesson} />,
      hideCta: true,
    })
  }

  return (
    <section className="section weekly" id="semaine">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">02 • À comprendre cette semaine</div>
          <h2>
            Trois leçons, <span>zéro jargon</span>
          </h2>
          <p>
            Des explications courtes et sourcées pour mieux lire l’actualité.
          </p>
        </div>
        <a href="#lecons" className="btn btn-white">
          {t('weekly.all')} <Icon name="arrow-right" size={15} />
        </a>
      </Reveal>

      {state.status === 'loading' ? (
        <div className="weekly-grid" aria-busy="true" aria-live="polite">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="weekly-card weekly-skeleton" key={index} />
          ))}
        </div>
      ) : null}

      {state.status === 'error' ? (
        <div className="inst-state">
          <Icon name="alert" size={20} />
          <p>{t('weekly.loadError')}</p>
          <button type="button" className="btn btn-navy" onClick={retry}>
            <Icon name="refresh" size={16} /> {t('common.retry')}
          </button>
        </div>
      ) : null}

      {state.status === 'empty' ? (
        <div className="inst-state">
          <Icon name="info" size={20} />
          <p>{t('weekly.empty')}</p>
        </div>
      ) : null}

      {state.status === 'ready' ? (
        <div className="weekly-grid">
          {state.items.map((lesson, index) => (
            <Reveal key={lesson.slug} delay={index * 120}>
              <article className="weekly-card">
                <div className="weekly-top">
                  <span className="weekly-num">0{index + 1}</span>
                  <span className="weekly-cat">
                    {CATEGORY_LABELS[lesson.category] || lesson.category}
                  </span>
                </div>
                <h3>{pickLocalized(lesson.title, lang)}</h3>
                <p>{pickLocalized(lesson.summary, lang)}</p>
                <div className="weekly-meta">
                  <span>
                    <Icon name="clock" size={14} /> {readingMinutes(lesson)} min
                  </span>
                  <span>
                    <Icon name="calendar" size={14} />{' '}
                    {formatShortDate(lesson.updatedAt || lesson.createdAt, lang)}
                  </span>
                  <span>
                    <Icon name="link" size={14} />{' '}
                    {Array.isArray(lesson.sources) ? lesson.sources.length : 0}
                  </span>
                </div>
                <div className="weekly-foot">
                  {lesson.needsReview ? (
                    <span className="badge b-tromp">
                      <Icon name="alert" size={12} /> {t('inst.review')}
                    </span>
                  ) : (
                    <span className="badge b-vrai">
                      <Icon name="shield-check" size={12} /> {t('inst.verified')}
                    </span>
                  )}
                  <button type="button" className="weekly-open" onClick={() => open(lesson)}>
                    {t('common.read')} <Icon name="arrow-right" size={15} />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : null}
    </section>
  )
}

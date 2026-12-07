import { useCallback, useEffect, useState } from 'react'
import { apiRequest, fetchInstitution, fetchLesson, formatDate } from '../api'
import { useAuth } from '../auth-hooks'
import { useLang } from '../i18n-hooks'
import { Link } from '../router'
import { useUI, useActiveAnchors } from '../ui-hooks'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Icon from '../components/Icon'
import Markdown from '../components/Markdown'
import ReadingProgress from '../components/ReadingProgress'
import FeedbackForm from '../components/FeedbackForm'
import LessonBody from '../components/LessonBody'
import InstitutionCard from '../components/InstitutionCard'
import { pickLocalized } from '../components/institution-utils'
import VerificationBadge from '../components/VerificationBadge'
import { institutionVerification } from '../verification'

const TOC_IDS = [
  'definition',
  'role',
  'enjeux',
  'limites',
  'pratique',
  'themes',
  'termes',
  'sources',
  'liees',
]

function SourceList({ sources, emptyLabel }) {
  if (!sources?.length) {
    return <p className="inst-muted">{emptyLabel}</p>
  }

  return (
    <ul className="source-list">
      {sources.map((source, index) => (
        <li key={`${source.url || source.title}-${index}`}>
          <Icon name="external" size={15} />
          <div>
            <b>{source.title}</b>
            {source.publisher ? <span> — {source.publisher}</span> : null}
            {source.date ? <span className="source-date"> · {source.date}</span> : null}
            {source.url ? (
              <a href={source.url} target="_blank" rel="noopener noreferrer">
                {source.url}
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function InstitutionDetailPage({ slug }) {
  const { lang, setLang, t } = useLang()
  const { token, user, refresh } = useAuth()
  const { openModal, notify } = useUI()
  const requestKey = `${slug}|${token || ''}`
  const [rawState, setState] = useState(() => ({
    key: requestKey,
    status: 'loading',
    data: null,
    error: '',
  }))
  const [retryKey, setRetryKey] = useState(0)
  const [lessonLoading, setLessonLoading] = useState('')
  const [savingVerification, setSavingVerification] = useState(false)
  const state =
    rawState.key === requestKey
      ? rawState
      : { status: 'loading', data: null, error: '' }

  const isAdmin = user?.role === 'admin'
  const activeToc = useActiveAnchors(TOC_IDS)

  const applyVerification = async (nextState) => {
    const institution = state.data?.institution
    if (!institution?._id || savingVerification) return

    setSavingVerification(true)
    try {
      const data = await apiRequest(
        `/institutions/${institution._id}/verification`,
        { method: 'PATCH', token, body: { state: nextState } },
      )
      const updated = data?.institution
      if (updated) {
        setState((current) =>
          current.data
            ? {
                ...current,
                data: {
                  ...current.data,
                  institution: { ...current.data.institution, ...updated },
                },
              }
            : current,
        )
      }
      notify(t('inst.admin.saved'))
    } catch (err) {
      notify(err?.message || t('inst.admin.error'))
    } finally {
      setSavingVerification(false)
    }
  }

  const load = useCallback(() => {
    let alive = true

    fetchInstitution(slug, { token })
      .then((data) => {
        if (alive) {
          setState({ key: requestKey, status: 'ready', data, error: '' })
        }
      })
      .catch((err) => {
        if (!alive) return
        if (err?.status === 404) {
          setState({
            key: requestKey,
            status: 'notfound',
            data: null,
            error: '',
          })
        } else {
          setState({
            key: requestKey,
            status: 'error',
            data: null,
            error: err?.message || '',
          })
        }
      })

    return () => {
      alive = false
    }
  }, [slug, token, requestKey])

  useEffect(() => {
    const cleanup = load()
    return cleanup
  }, [load, retryKey])

  const retry = () => {
    setState({
      key: requestKey,
      status: 'loading',
      data: null,
      error: '',
    })
    setRetryKey((value) => value + 1)
  }

  useEffect(() => {
    if (state.data?.institution) {
      document.title = `${pickLocalized(state.data.institution.name, lang)} — WAAI`
    }
  }, [state.data, lang])

  useEffect(() => {
    if (!token) return undefined
    refresh().catch(() => {})
    return undefined
  }, [token, refresh])

  const openFeedback = () => {
    openModal({
      title: t('feedback.title'),
      body: <FeedbackForm targetType="institution" targetSlug={slug} />,
      hideCta: true,
    })
  }

  const openLesson = async (lesson) => {
    if (lessonLoading) return
    setLessonLoading(lesson.slug)

    try {
      const full = await fetchLesson(lesson.slug)
      openModal({
        title: pickLocalized(full.title, lang),
        ar: lang !== 'ar' ? pickLocalized(full.title, 'ar') : '',
        body: <LessonBody lesson={full} />,
        hideCta: true,
      })
    } catch (err) {
      notify(err?.message || t('common.error'))
    } finally {
      setLessonLoading('')
    }
  }

  const renderBody = () => {
    if (state.status === 'loading') {
      return (
        <div className="inst-detail-loading" aria-busy="true">
          <div className="inst-skeleton tall" />
          <div className="inst-skeleton tall" />
        </div>
      )
    }

    if (state.status === 'notfound') {
      return (
        <div className="inst-state">
          <Icon name="search" size={22} />
          <p>{t('inst.notFound')}</p>
          <Link to="/institutions" className="btn btn-navy">
            <Icon name="chevron-left" size={16} /> {t('inst.all')}
          </Link>
        </div>
      )
    }

    if (state.status === 'error') {
      return (
        <div className="inst-state">
          <Icon name="alert" size={20} />
          <p>{state.error || t('inst.loadError')}</p>
          <button type="button" className="btn btn-navy" onClick={retry}>
            <Icon name="refresh" size={16} /> {t('common.retry')}
          </button>
        </div>
      )
    }

    const { institution, readingMinutes, children, related, parentInstitution, lessons } =
      state.data

    const name = pickLocalized(institution.name, lang)
    const tagline = pickLocalized(institution.tagline, lang)
    const findings = institution.reality?.findings || []
    const viewpoints = institution.reality?.viewpoints || []
    const note = pickLocalized(institution.reality?.note, lang)
    const topics = institution.topics || []
    const keyTerms = institution.keyTerms || []
    const sources = institution.sources || []

    const toc = [
      { id: 'definition', label: t('inst.section.definition') },
      { id: 'role', label: t('inst.section.role') },
      { id: 'enjeux', label: t('inst.section.stakes') },
      { id: 'limites', label: t('inst.section.limits') },
      { id: 'pratique', label: t('inst.section.practice') },
      { id: 'themes', label: t('inst.section.topics') },
      { id: 'termes', label: t('inst.section.terms') },
      { id: 'sources', label: t('inst.section.sources') },
      { id: 'liees', label: t('inst.section.related') },
    ]

    return (
      <div className="inst-detail-layout">
        <aside className="inst-toc" aria-label={t('inst.toc')}>
          <b>{t('inst.toc')}</b>
          <nav>
            {toc.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={activeToc === item.id ? 'is-active' : ''}
              >
                {item.label}
              </a>
            ))}
          </nav>
          <button type="button" className="btn btn-white small" onClick={openFeedback}>
            <Icon name="alert" size={14} /> {t('feedback.report')}
          </button>
        </aside>

        <article className="inst-detail">
          <header className="inst-detail-head">
            <nav className="inst-breadcrumb" aria-label="Fil d’Ariane">
              <Link to="/accueil">{t('common.home')}</Link>
              <span>/</span>
              <Link to="/institutions">{t('inst.title')}</Link>
              {parentInstitution ? (
                <>
                  <span>/</span>
                  <Link to={`/institutions/${parentInstitution.slug}`}>
                    {pickLocalized(parentInstitution.name, lang)}
                  </Link>
                </>
              ) : null}
              <span>/</span>
              <span aria-current="page">{name}</span>
            </nav>

            <span className="inst-detail-icon" aria-hidden="true">
              <Icon name={institution.icon || 'landmark'} size={34} />
            </span>
            <h1>{name}</h1>
            {lang !== 'ar' && institution.name?.ar ? (
              <div className="ar inst-detail-ar">{institution.name.ar}</div>
            ) : null}
            <p className="inst-detail-tagline">{tagline}</p>

            <div className="inst-detail-meta">
              <VerificationBadge institution={institution} />
              <span>
                <Icon name="clock" size={14} />{' '}
                {lang === 'ar'
                  ? `${readingMinutes.ar || readingMinutes.fr} دقيقة قراءة`
                  : `${readingMinutes.fr} min de lecture`}
              </span>
              <span>
                <Icon name="calendar" size={14} /> {t('inst.lastReview')} :{' '}
                {formatDate(institution.lastReviewedAt, lang) || t('inst.pending')}
              </span>
            </div>

            <div className="inst-detail-actions">
              <Link
                to={`/assistant?institution=${encodeURIComponent(institution.slug)}`}
                className="btn btn-red"
              >
                <Icon name="message" size={16} /> {t('inst.ask')}
              </Link>
              <button type="button" className="btn btn-white" onClick={openFeedback}>
                <Icon name="alert" size={16} /> {t('feedback.report')}
              </button>
            </div>

            {isAdmin ? (
              <div className="inst-admin-panel">
                <b>
                  <Icon name="shield-check" size={15} /> {t('inst.admin.title')}
                </b>
                <div className="inst-admin-actions">
                  <button
                    type="button"
                    className="btn btn-teal small"
                    disabled={savingVerification}
                    onClick={() => applyVerification('verified')}
                  >
                    <Icon name="check" size={14} /> {t('inst.admin.verified')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-white small"
                    disabled={savingVerification}
                    onClick={() => applyVerification('pending')}
                  >
                    <Icon name="alert" size={14} /> {t('inst.admin.pending')}
                  </button>
                  <button
                    type="button"
                    className="btn btn-white small"
                    disabled={savingVerification}
                    onClick={() => applyVerification('draft')}
                  >
                    <Icon name="file-text" size={14} /> {t('inst.admin.draft')}
                  </button>
                </div>
              </div>
            ) : null}

            {institutionVerification(institution) === 'pending' ? (
              <p className="inst-review-note">
                <Icon name="info" size={15} /> {t('inst.reviewNote')}
              </p>
            ) : null}
          </header>

          <section id="definition" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.definition')}</h2>
            <Markdown>{pickLocalized(institution.definition, lang)}</Markdown>
          </section>

          <section id="role" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.role')}</h2>
            <Markdown>{pickLocalized(institution.role, lang)}</Markdown>
          </section>

          <section id="enjeux" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.stakes')}</h2>
            <Markdown>{pickLocalized(institution.stakes, lang)}</Markdown>
          </section>

          <section id="pratique" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.practice')}</h2>
            <div className="inst-two-col">
              <div id="limites" className="inst-col" tabIndex={-1}>
                <h3>
                  <Icon name="scale" size={18} /> {t('inst.framework')}
                </h3>
                <Markdown>{pickLocalized(institution.limits, lang)}</Markdown>
              </div>

              <div className="inst-col">
                <h3>
                  <Icon name="eye" size={18} /> {t('inst.observations')}
                </h3>

                {findings.length ? (
                  findings.map((finding, index) => (
                    <div className="reality-item" key={`finding-${index}`}>
                      <Markdown>{pickLocalized(finding.statement, lang)}</Markdown>
                      <p className="reality-source">
                        <Icon name="link" size={13} /> {finding.source?.title}
                        {finding.source?.publisher ? ` — ${finding.source.publisher}` : ''}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="inst-muted">{t('inst.noFindings')}</p>
                )}

                {viewpoints.length ? (
                  <div className="viewpoints">
                    <h4>{t('inst.viewpoints')}</h4>
                    {viewpoints.map((viewpoint, index) => (
                      <div className="reality-item" key={`viewpoint-${index}`}>
                        <b>{pickLocalized(viewpoint.holder, lang)}</b>
                        <Markdown>{pickLocalized(viewpoint.position, lang)}</Markdown>
                        <p className="reality-source">
                          <Icon name="link" size={13} /> {viewpoint.source?.title}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}

                {note ? <Markdown>{note}</Markdown> : null}
                <p className="inst-observation-note">{t('inst.observationNote')}</p>
              </div>
            </div>
          </section>

          <section id="themes" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.topics')}</h2>
            {topics.length ? (
              <div className="topic-list">
                {topics.map((topic) => (
                  <div
                    className="topic-block"
                    id={`topic-${topic.slug}`}
                    key={topic.slug}
                    tabIndex={-1}
                  >
                    <h3>{pickLocalized(topic.label, lang)}</h3>
                    <Markdown>{pickLocalized(topic.body, lang)}</Markdown>
                    {topic.sources?.length ? (
                      <SourceList sources={topic.sources} emptyLabel={t('inst.sourcesMissing')} />
                    ) : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="inst-muted">{t('inst.noTopics')}</p>
            )}
          </section>

          <section id="termes" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.terms')}</h2>
            {keyTerms.length ? (
              <dl className="terms-list">
                {keyTerms.map((entry, index) => (
                  <div key={`term-${index}`}>
                    <dt>{pickLocalized(entry.term, lang)}</dt>
                    <dd>{pickLocalized(entry.meaning, lang)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="inst-muted">{t('inst.noTerms')}</p>
            )}
          </section>

          <section id="sources" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.sources')}</h2>
            <SourceList sources={sources} emptyLabel={t('inst.sourcesMissing')} />
          </section>

          <section id="liees" className="inst-block" tabIndex={-1}>
            <h2>{t('inst.section.related')}</h2>

            {children.length ? (
              <>
                <h3 className="inst-subtitle">{t('inst.children')}</h3>
                <div className="inst-grid inst-grid-small">
                  {children.map((child) => (
                    <InstitutionCard key={child.slug} institution={child} />
                  ))}
                </div>
              </>
            ) : null}

            {related.length ? (
              <>
                <h3 className="inst-subtitle">{t('inst.relatedInstitutions')}</h3>
                <div className="inst-grid inst-grid-small">
                  {related.map((item) => (
                    <InstitutionCard key={item.slug} institution={item} />
                  ))}
                </div>
              </>
            ) : null}

            {lessons.length ? (
              <>
                <h3 className="inst-subtitle">{t('inst.relatedLessons')}</h3>
                <div className="lesson-link-grid">
                  {lessons.map((lesson) => (
                    <button
                      type="button"
                      className="lesson-link"
                      key={lesson.slug}
                      onClick={() => openLesson(lesson)}
                      disabled={lessonLoading === lesson.slug}
                    >
                      <span>
                        <Icon name="book-open" size={17} />{' '}
                        {pickLocalized(lesson.title, lang)}
                      </span>
                      <Icon
                        name={lessonLoading === lesson.slug ? 'refresh' : 'arrow-right'}
                        size={16}
                      />
                    </button>
                  ))}
                </div>
              </>
            ) : null}

            {!children.length && !related.length && !lessons.length ? (
              <p className="inst-muted">{t('inst.noRelated')}</p>
            ) : null}
          </section>
        </article>
      </div>
    )
  }

  return (
    <>
      <ReadingProgress />
      <Header lang={lang} setLang={setLang} />
      <main className="institution-detail-page">{renderBody()}</main>
      <Footer />
    </>
  )
}

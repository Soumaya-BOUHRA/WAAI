import { useEffect, useMemo, useState } from 'react'
import { askAssistant, fetchInstitution } from '../api'
import { useAuth } from '../auth-hooks'
import { useLang } from '../i18n-hooks'
import { Link } from '../router'
import { useLocation } from '../router-hooks'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Icon from '../components/Icon'
import { pickLocalized } from '../components/institution-utils'

export default function AssistantPage() {
  const { lang, setLang, t } = useLang()
  const { token } = useAuth()
  const { search } = useLocation()

  const contextSlug = useMemo(() => {
    const params = new URLSearchParams(search)
    return params.get('institution') || ''
  }, [search])

  const [contextState, setContextState] = useState({ key: '', data: null })
  const [question, setQuestion] = useState('')
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const context =
    contextState.key === contextSlug ? contextState.data : null

  useEffect(() => {
    if (!contextSlug) return undefined

    let alive = true
    fetchInstitution(contextSlug)
      .then((data) => {
        if (alive) {
          setContextState({
            key: contextSlug,
            data: data?.institution || null,
          })
        }
      })
      .catch(() => {
        if (alive) setContextState({ key: contextSlug, data: null })
      })

    return () => {
      alive = false
    }
  }, [contextSlug])

  const submit = async (event) => {
    event.preventDefault()
    if (status === 'loading') return

    const clean = question.trim()
    if (clean.length < 3) {
      setError(t('assistant.tooShort'))
      return
    }

    setStatus('loading')
    setError('')
    setResult(null)

    try {
      const data = await askAssistant({
        question: clean,
        language: lang,
        contextSlug: contextSlug || undefined,
        token,
      })
      setResult(data)
      setStatus('ready')
    } catch (err) {
      setError(err?.message || t('common.error'))
      setStatus('idle')
    }
  }

  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <main className="assistant-page">
        <section className="assistant-head">
          <Link to={contextSlug ? `/institutions/${contextSlug}` : '/institutions'} className="explorer-back">
            <Icon name="chevron-left" size={16} />
            {contextSlug ? t('inst.backToFiche') : t('inst.title')}
          </Link>
          <div className="kicker">Assistant civique</div>
          <h1>{t('assistant.title')}</h1>
          <p>{t('assistant.subtitle')}</p>
        </section>

        {context ? (
          <div className="assistant-context">
            <Icon name="landmark" size={18} />
            <div>
              <small>{t('assistant.context')}</small>
              <b>{pickLocalized(context.name, lang)}</b>
            </div>
            <Link to={`/institutions/${context.slug}`} className="chip chip-link">
              {t('inst.open')}
            </Link>
          </div>
        ) : null}

        <form className="assistant-form" onSubmit={submit}>
          <label htmlFor="assistant-question">{t('assistant.question')}</label>
          <textarea
            id="assistant-question"
            rows={3}
            maxLength={1200}
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder={t('assistant.placeholder')}
          />
          <div className="assistant-form-foot">
            <small>{question.length} / 1200</small>
            <button type="submit" className="btn btn-red" disabled={status === 'loading'}>
              <Icon name={status === 'loading' ? 'refresh' : 'send'} size={15} />
              {status === 'loading' ? t('common.loading') : t('assistant.ask')}
            </button>
          </div>
          {error ? (
            <p className="field-error" role="alert">
              {error}
            </p>
          ) : null}
        </form>

        {status === 'ready' && result ? (
          <section className="assistant-answer-card" aria-live="polite">
            <h2>{t('assistant.answer')}</h2>
            <p className="assistant-answer">{result.answer}</p>

            {result.warnings?.length ? (
              <ul className="assistant-warnings">
                {result.warnings.map((warning) => (
                  <li key={warning}>
                    <Icon name="alert" size={14} /> {warning}
                  </li>
                ))}
              </ul>
            ) : null}

            {result.lessons?.length ? (
              <div className="assistant-refs">
                <b>{t('assistant.lessonsUsed')}</b>
                <div className="chips">
                  {result.lessons.map((lesson) => (
                    <span className="chip" key={lesson.slug}>
                      <Icon name="book-open" size={13} /> {pickLocalized(lesson.title, lang)}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {result.institutions?.length ? (
              <div className="assistant-refs">
                <b>{t('assistant.institutionsUsed')}</b>
                <div className="chips">
                  {result.institutions.map((institution) => (
                    <Link
                      to={`/institutions/${institution.slug}`}
                      className="chip chip-link"
                      key={institution.slug}
                    >
                      <Icon name="landmark" size={13} />{' '}
                      {pickLocalized(institution.name, lang)}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            <p className="assistant-note">
              <Icon name="info" size={14} /> {t('assistant.note')}
            </p>
          </section>
        ) : null}
      </main>
      <Footer />
    </>
  )
}

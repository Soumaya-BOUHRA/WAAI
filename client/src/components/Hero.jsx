import { useEffect, useMemo, useState } from 'react'
import { fetchInstitutions, fetchLesson, fetchLessons, fetchStats } from '../api'
import { dossiers } from '../data'
import { Counter, Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import { Link } from '../router'
import { useNavigate } from '../router-hooks'
import { useLang } from '../i18n-hooks'
import Icon, { MoroccoFlag } from './Icon'
import LogoDots from './LogoDots'
import LessonBody from './LessonBody'
import { pickLocalized } from './institution-utils'

function normalize(value) {
  return (value || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

const METRICS = [
  {
    key: 'lessons',
    icon: 'book-open',
    label: { fr: 'Leçons publiées', ar: 'دروس منشورة' },
  },
  {
    key: 'factChecks',
    icon: 'shield-check',
    label: { fr: 'Analyses de vérification', ar: 'تحليلات تحقق' },
  },
  {
    key: 'users',
    icon: 'users',
    label: { fr: 'Comptes citoyens', ar: 'حسابات مواطنة' },
  },
  {
    key: 'initiatives',
    icon: 'trophy',
    label: { fr: 'Initiatives locales', ar: 'مبادرات محلية' },
  },
]

const MINIMUMS = { lessons: 10, factChecks: 10, users: 25, initiatives: 5 }

const copy = {
  fr: {
    eyebrow: 'NOUVEAU • En Français & Arabe',
    h1: (
      <>
        Comprendre.
        <br />
        Vérifier. <span className="r">Participer.</span>
        <br />
        <span className="t">C’est ça, WAAI.</span>
      </>
    ),
    lead: (
      <>
        WAAI t’aide à comprendre tes institutions, tes droits, l’économie et la
        société — sans propagande, sans parti. Chaque contenu indique ses
        sources et sa date de mise à jour.{' '}
        <b>Bghiti tfhem, machi ghir tsma3 ?</b> Commence ici.
      </>
    ),
    trust: (
      <>
        <span>
          <Icon name="check" size={14} /> Aucune affiliation politique
        </span>
        <span>
          <Icon name="check" size={14} /> Gratuit pour tous
        </span>
        <span>
          <Icon name="alert" size={14} /> Contenu en cours de vérification
        </span>
      </>
    ),
    statsNote: 'Chiffres lus en direct depuis l’API WAAI.',
  },
  ar: {
    eyebrow: 'جديد • بالعربية والفرنسية',
    h1: (
      <>
        افهم. تحقق. <span className="r">شارك.</span>
        <br />
        <span className="t">هذا هو وعي.</span>
      </>
    ),
    lead: (
      <>
        منصة مغربية مستقلة كتعاونك تفهم المؤسسات والحقوق والاقتصاد — بلا دعاية،
        بلا حزب. كل محتوى كيوضح مصادرو وتاريخ آخر تحديث.{' '}
        <b>بغيتي تفهم، ماشي غير تسمع؟</b>
      </>
    ),
    trust: (
      <>
        <span>
          <Icon name="check" size={14} /> بلا انتماء سياسي
        </span>
        <span>
          <Icon name="check" size={14} /> مجاني للجميع
        </span>
        <span>
          <Icon name="alert" size={14} /> محتوى قيد التحقق
        </span>
      </>
    ),
    statsNote: 'أرقام مقروءة مباشرة من واجهة WAAI.',
  },
}

export default function Hero({ lang, onSearch }) {
  const t = copy[lang] || copy.fr
  const { t: translate } = useLang()
  const navigate = useNavigate()
  const { openModal, notify } = useUI()
  const [statsData, setStatsData] = useState(null)
  const [searchIndex, setSearchIndex] = useState([])
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    let alive = true
    fetchStats()
      .then((data) => {
        if (alive) setStatsData(data)
      })
      .catch(() => {
        if (alive) setStatsData(null)
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    let alive = true

    Promise.all([fetchInstitutions(), fetchLessons({ limit: 12 })])
      .then(([institutionData, lessonData]) => {
        if (!alive) return
        const institutions = (institutionData?.institutions || []).map((item) => ({
          type: 'institution',
          slug: item.slug,
          icon: item.icon || 'landmark',
          label: pickLocalized(item.name, lang),
          sub: pickLocalized(item.tagline, lang),
        }))
        const lessons = (lessonData?.lessons || []).map((item) => ({
          type: 'lesson',
          slug: item.slug,
          icon: 'book-open',
          label: pickLocalized(item.title, lang),
          sub: pickLocalized(item.summary, lang),
        }))
        setSearchIndex([...institutions, ...lessons])
      })
      .catch(() => {
        if (alive) setSearchIndex([])
      })

    return () => {
      alive = false
    }
  }, [lang])

  const normalizedQuery = normalize(query)

  const matches = useMemo(() => {
    if (normalizedQuery.length < 2) return []

    const dossierItems = dossiers.map((item) => ({
      type: 'dossier',
      slug: item.title,
      icon: item.icon,
      label: item.title,
      sub: item.desc,
    }))

    return [...searchIndex, ...dossierItems]
      .filter(
        (item) =>
          normalize(item.label).includes(normalizedQuery) ||
          normalize(item.sub).includes(normalizedQuery),
      )
      .slice(0, 6)
  }, [normalizedQuery, searchIndex])

  const showSuggestions = searchOpen && normalizedQuery.length >= 2

  const submitSearch = (event) => {
    event.preventDefault()
    const clean = query.trim()
    if (!clean) return
    setSearchOpen(false)
    onSearch?.(clean)
  }

  const selectSuggestion = async (item) => {
    setSearchOpen(false)

    if (item.type === 'institution') {
      navigate(`/institutions/${item.slug}`)
      return
    }

    if (item.type === 'lesson') {
      try {
        const lesson = await fetchLesson(item.slug)
        openModal({
          title: pickLocalized(lesson.title, lang),
          ar: lang !== 'ar' ? pickLocalized(lesson.title, 'ar') : '',
          body: <LessonBody lesson={lesson} />,
          hideCta: true,
        })
      } catch (err) {
        notify(err?.message || translate('common.error'))
      }
      return
    }

    onSearch?.(item.label)
  }

  const visibleStats = statsData
    ? METRICS.filter(
        (metric) => Number(statsData[metric.key]) >= MINIMUMS[metric.key],
      )
    : []
  const showStats = visibleStats.length >= 2

  return (
    <section className="hero" id="accueil">
      <div className="aurora aurora-1" />
      <div className="aurora aurora-2" />
      <div className="hero-ring hero-ring-1" />
      <div className="hero-ring hero-ring-2" />

      <div className="hero-wrap">
        <div className="hero-copy">
          <span
            className="eyebrow"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="0"
          >
            <LogoDots /> {t.eyebrow} &nbsp;
            <MoroccoFlag width={18} /> Maroc
          </span>
          <h1
            className="hero-line"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="120"
            lang={lang}
          >
            {t.h1}
          </h1>
          <p
            className="ar-big"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="240"
          >
            اللقاح الفعّال هو <b>وعي</b> الناس !
          </p>
          <p
            className="lead"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="360"
          >
            {t.lead}
          </p>

          <div
            className="hero-search"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="480"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setSearchOpen(false)
              }
            }}
          >
            <form role="search" onSubmit={submitSearch}>
              <div className="hero-search-box">
                <Icon name="search" size={20} />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value)
                    setSearchOpen(true)
                  }}
                  onFocus={() => setSearchOpen(true)}
                  placeholder={translate('hero.searchPlaceholder')}
                  aria-label={translate('hero.searchPlaceholder')}
                  aria-expanded={showSuggestions}
                  aria-controls="hero-search-list"
                  autoComplete="off"
                />
                <button type="submit" className="btn btn-red">
                  {translate('hero.search')}
                  <span className="btn-orb">
                    <Icon name="arrow-right" size={15} />
                  </span>
                </button>
              </div>

              {showSuggestions ? (
                matches.length ? (
                  <ul className="hero-suggestions" id="hero-search-list" role="listbox">
                    {matches.map((item) => (
                      <li key={`${item.type}-${item.slug}`} role="option" aria-selected="false">
                        <button type="button" onClick={() => selectSuggestion(item)}>
                          <span className="sug-icon">
                            <Icon name={item.icon} size={17} />
                          </span>
                          <span className="sug-text">
                            <b>{item.label}</b>
                            {item.sub ? <small>{item.sub}</small> : null}
                          </span>
                          <span className="sug-type">
                            {translate(`search.type.${item.type}`)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="hero-suggestions empty">
                    {translate('hero.noSuggestion')}
                  </div>
                )
              ) : null}
            </form>

            <div className="hero-search-hints">
              <span>{translate('hero.try')}</span>
              {['Constitution', 'Parlement', 'HCP'].map((term) => (
                <button
                  type="button"
                  key={term}
                  onClick={() => {
                    setQuery(term)
                    setSearchOpen(true)
                  }}
                >
                  {term}
                </button>
              ))}
            </div>
          </div>

          <div
            className="hero-ctas"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="600"
          >
            <Link to="/explorer" className="btn btn-red hero-cta-primary">
              <Icon name="compass" size={18} />
              {translate('nav.explore')}
              <span className="btn-orb">
                <Icon name="arrow-right" size={15} />
              </span>
            </Link>
            <Link to="/connexion" className="btn btn-white hero-cta-secondary">
              <Icon name="user" size={18} />
              {translate('nav.login')}
              <span className="btn-orb">
                <Icon name="arrow-right" size={15} />
              </span>
            </Link>
          </div>

          <p
            className="trust"
            data-reveal="up"
            data-reveal-onload
            data-reveal-delay="720"
          >
            {t.trust}
          </p>
        </div>
      </div>

      {showStats && (
        <div className="stats">
          {visibleStats.map((metric, i) => (
            <Reveal className="stat" key={metric.key} delay={i * 120}>
              <i>
                <Icon name={metric.icon} size={22} />
              </i>
              <div>
                <b>
                  <Counter to={Number(statsData[metric.key])} />
                </b>
                <p>{metric.label[lang] || metric.label.fr}</p>
              </div>
            </Reveal>
          ))}
          <p className="stats-note">{t.statsNote}</p>
        </div>
      )}
    </section>
  )
}

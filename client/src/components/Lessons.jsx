import { useEffect, useState } from 'react'
import { fetchLessons, formatDate } from '../api'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import Icon from './Icon'

const categoryLabels = {
  institutions: { fr: 'Institutions', ar: 'المؤسسات' },
  rights: { fr: 'Droits', ar: 'الحقوق' },
  social: { fr: 'Société', ar: 'المجتمع' },
  economy: { fr: 'Économie', ar: 'الاقتصاد' },
  'media-literacy': { fr: 'Éducation aux médias', ar: 'التربية الإعلامية' },
}

export default function Lessons({ lang }) {
  const [lessons, setLessons] = useState(null)
  const { openModal } = useUI()

  useEffect(() => {
    let alive = true
    fetchLessons({ limit: 12 })
      .then((data) => {
        if (alive) setLessons(Array.isArray(data?.lessons) ? data.lessons : [])
      })
      .catch(() => {
        if (alive) setLessons([])
      })
    return () => {
      alive = false
    }
  }, [])

  if (!lessons || lessons.length === 0) return null

  const pick = (field) => field?.[lang] || field?.fr || field?.ar || ''
  const category = (value) =>
    categoryLabels[value]?.[lang] || categoryLabels[value]?.fr || value
  const anyReview = lessons.some((lesson) => lesson.needsReview)

  const open = (lesson) => {
    const sources = Array.isArray(lesson.sources) ? lesson.sources : []
    openModal({
      title: pick(lesson.title),
      ar: category(lesson.category),
      body: (
        <>
          <span
            className={`badge ${lesson.needsReview ? 'b-tromp' : 'b-vrai'} method-badge`}
          >
            <Icon
              name={lesson.needsReview ? 'alert' : 'shield-check'}
              size={14}
            />{' '}
            {lesson.needsReview
              ? 'Contenu en cours de vérification'
              : 'Contenu vérifié'}
          </span>
          <p className="lesson-modal-summary">{pick(lesson.summary)}</p>
          <p>{pick(lesson.body)}</p>
          <p className="lesson-date">
            <Icon name="calendar" size={14} /> Dernière vérification / mise à
            jour : {formatDate(lesson.updatedAt, lang)}
          </p>
          <b className="lesson-src-title">Sources</b>
          {sources.length ? (
            <ul className="lesson-sources">
              {sources.map((source) => (
                <li key={`${source.url}-${source.title}`}>
                  <Icon name="external" size={14} />
                  <a href={source.url} target="_blank" rel="noreferrer noopener">
                    {source.title}
                    {source.publisher ? ` — ${source.publisher}` : ''}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="lesson-empty">
              Aucune source publiée pour cette leçon pour l’instant.
            </p>
          )}
        </>
      ),
    })
  }

  return (
    <section className="section" id="lecons">
      <Reveal className="sec-head">
        <div>
          <div className="kicker">04 • Leçons</div>
          <h2>
            Leçons <span>publiées</span>
          </h2>
          <p>
            Chaque leçon affiche ses sources et sa date de dernière mise à jour.
          </p>
        </div>
        {anyReview && (
          <span className="badge b-tromp method-badge">
            <Icon name="alert" size={14} /> Contenu en cours de vérification
          </span>
        )}
      </Reveal>

      <div className="lessons">
        {lessons.map((lesson, i) => (
          <Reveal
            as="article"
            key={lesson.slug}
            delay={(i % 3) * 120}
            className="lesson-card"
          >
            <div className="lesson-top">
              <span className="chip">{category(lesson.category)}</span>
              {lesson.needsReview && (
                <span className="badge b-tromp">À vérifier</span>
              )}
            </div>
            <h3>{pick(lesson.title)}</h3>
            <p>{pick(lesson.summary)}</p>
            <p className="lesson-date">
              <Icon name="calendar" size={14} />{' '}
              {formatDate(lesson.updatedAt, lang)}
            </p>
            <p className="lesson-src-count">
              <Icon name="link" size={14} /> {lesson.sources?.length ?? 0}{' '}
              source(s)
            </p>
            <button className="lesson-open" onClick={() => open(lesson)}>
              Lire la leçon <Icon name="arrow-right" size={15} />
            </button>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

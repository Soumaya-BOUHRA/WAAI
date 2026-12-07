import { formatDate } from '../api'
import { useLang } from '../i18n-hooks'
import Icon from './Icon'
import Markdown from './Markdown'
import { pickLocalized } from './institution-utils'

export default function LessonBody({ lesson }) {
  const { lang, t } = useLang()
  if (!lesson) return null

  const sources = Array.isArray(lesson.sources) ? lesson.sources : []

  return (
    <div className="lesson-body">
      <span className={`badge ${lesson.needsReview ? 'b-tromp' : 'b-vrai'} method-badge`}>
        <Icon name={lesson.needsReview ? 'alert' : 'shield-check'} size={14} />{' '}
        {lesson.needsReview ? t('inst.review') : t('inst.verified')}
      </span>

      <Markdown>{pickLocalized(lesson.summary, lang)}</Markdown>
      <Markdown>{pickLocalized(lesson.body, lang)}</Markdown>

      <p className="lesson-date">
        <Icon name="calendar" size={14} /> {t('inst.lastReview')} :{' '}
        {formatDate(lesson.updatedAt, lang)}
      </p>

      <b className="lesson-src-title">{t('inst.sources')}</b>
      {sources.length ? (
        <ul className="lesson-sources">
          {sources.map((source) => (
            <li key={`${source.url}-${source.title}`}>
              <Icon name="external" size={14} />
              {source.url ? (
                <a href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.title}
                  {source.publisher ? ` — ${source.publisher}` : ''}
                </a>
              ) : (
                <span>
                  {source.title}
                  {source.publisher ? ` — ${source.publisher}` : ''}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="lesson-empty">{t('inst.sourcesMissing')}</p>
      )}
    </div>
  )
}

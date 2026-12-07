import { useEffect } from 'react'
import { apiRequest, formatShortDate } from '../../api'
import { useApi, useAuth } from '../../auth-hooks'
import { categoryLabel, levelLabel, useLang } from '../../i18n-hooks'
import { Link } from '../../router'
import { Counter, Reveal } from '../../ui'
import { useInView } from '../../ui-hooks'
import Icon from '../Icon'

function initials(user) {
  const first = (user?.firstName || user?.name || 'W').trim()
  const last = (user?.lastName || '').trim()
  const a = Array.from(first)[0] || 'W'
  const b = last ? Array.from(last)[0] : ''
  return `${a}${b}`.toUpperCase()
}

export function Avatar({ user, size = 44 }) {
  const dimension = { width: size, height: size }

  if (user?.avatarUrl) {
    return (
      <img
        className="dash-avatar"
        style={dimension}
        src={user.avatarUrl}
        alt={user.name || 'WAAI'}
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    )
  }

  return (
    <span className="dash-avatar initials" style={dimension} aria-hidden="true">
      {initials(user)}
    </span>
  )
}

export function ProgressBar({ value = 0, label }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0))
  const [ref, inView] = useInView({ threshold: 0.3 })

  return (
    <div className="progress-block">
      {label && (
        <div className="progress-label">
          <span>{label}</span>
          <b>{safe}%</b>
        </div>
      )}
      <div
        ref={ref}
        className="progress"
        role="progressbar"
        aria-valuenow={safe}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{ '--progress': inView ? safe / 100 : 0 }}
      >
        <i />
      </div>
    </div>
  )
}

export function DashboardPageHeader({ eyebrow, title, description, actions }) {
  return (
    <Reveal className="dash-page-head">
      <div>
        {eyebrow && <span className="dash-eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="dash-page-actions">{actions}</div>}
    </Reveal>
  )
}

function parseStatValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return { to: value, suffix: '', decimals: 0 }
  }
  const match = String(value ?? '')
    .trim()
    .match(/^(\d+(?:[.,]\d+)?)(.*)$/)
  if (!match) return null
  const decimals = (match[1].split(/[.,]/)[1] || '').length
  const to = Number(match[1].replace(',', '.'))
  if (!Number.isFinite(to)) return null
  return { to, suffix: match[2], decimals }
}

export function StatCard({
  icon,
  label,
  value,
  hint,
  tone = 'navy',
  delay = 0,
}) {
  const animated = parseStatValue(value)

  return (
    <Reveal className={`dash-stat ${tone}`} delay={delay}>
      <span className="dash-stat-ic">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <b>
          {animated ? (
            <Counter
              to={animated.to}
              suffix={animated.suffix}
              decimals={animated.decimals}
            />
          ) : (
            value
          )}
        </b>
        <span>{label}</span>
        {hint && <small>{hint}</small>}
      </div>
    </Reveal>
  )
}

export function EmptyState({ icon = 'sparkles', title, description, action }) {
  return (
    <div className="dash-empty">
      <span className="dash-empty-ic">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      {description && <p>{description}</p>}
      {action}
    </div>
  )
}

export function DashAlert({ type = 'error', children }) {
  if (!children) return null
  return (
    <div className={`dash-alert ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon name={type === 'error' ? 'alert' : 'check'} size={17} />
      <span>{children}</span>
    </div>
  )
}

export function PageSkeleton({ rows = 3 }) {
  return (
    <div className="dash-skeleton" aria-hidden="true">
      <div className="sk sk-title" />
      <div className="sk-grid">
        {Array.from({ length: rows }).map((_, index) => (
          <div className="sk sk-card" key={index} />
        ))}
      </div>
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  const { t } = useLang()
  return (
    <div className="dash-error">
      <Icon name="alert" size={24} />
      <p>{message || t('dash.loadError')}</p>
      {onRetry && (
        <button className="btn btn-white btn-sm" onClick={onRetry}>
          <Icon name="refresh" size={15} /> {t('dash.tryAgain')}
        </button>
      )}
    </div>
  )
}

export function LessonTile({
  lesson,
  completed = false,
  favorite = false,
  showFavorite = true,
  showComplete = true,
  onOpen,
  onComplete,
  onFavorite,
  busy = false,
  delay = 0,
}) {
  const { t, lang } = useLang()
  const title = lesson.title?.[lang] || lesson.title?.fr || lesson.title?.ar || ''
  const summary =
    lesson.summary?.[lang] || lesson.summary?.fr || lesson.summary?.ar || ''

  return (
    <Reveal
      as="article"
      className={`dash-lesson ${completed ? 'is-completed' : ''}`}
      delay={delay}
    >
      <div className="dash-lesson-top">
        <span className="chip">{categoryLabel(t, lesson.category)}</span>
        <div className="dash-lesson-tools">
          {completed && (
            <span className="dash-complete-badge">
              <Icon name="badge-check" size={14} /> {t('dash.completed')}
            </span>
          )}
          {showFavorite && (
            <button
              type="button"
              className={`icon-btn ${favorite ? 'on' : ''}`}
              onClick={() => onFavorite?.(lesson, favorite)}
              disabled={busy}
              aria-pressed={favorite}
              title={favorite ? t('dash.remove') : t('dash.save')}
            >
              <Icon name={favorite ? 'bookmark-check' : 'bookmark'} size={17} />
            </button>
          )}
        </div>
      </div>

      <h3>{title}</h3>
      <p>{summary}</p>

      <div className="dash-lesson-meta">
        <span>
          <Icon name="clock" size={13} /> {levelLabel(t, lesson.level)}
        </span>
        <span>
          <Icon name="calendar" size={13} /> {formatShortDate(lesson.updatedAt, lang)}
        </span>
        <span>
          <Icon name="link" size={13} /> {lesson.sourcesCount ?? 0}
        </span>
      </div>

      <div className="dash-lesson-actions">
        <button
          type="button"
          className="btn btn-navy btn-sm"
          onClick={() => onOpen?.(lesson)}
        >
          <Icon name="book-open" size={15} /> {t('dash.openLesson')}
        </button>
        {showComplete && !completed && (
          <button
            type="button"
            className="btn btn-white btn-sm"
            onClick={() => onComplete?.(lesson)}
            disabled={busy}
          >
            <Icon name="check" size={15} /> {t('dash.markComplete')}
          </button>
        )}
      </div>
    </Reveal>
  )
}

export function LessonModal({
  lesson,
  onClose,
  onComplete,
  onFavorite,
  favorite = false,
  completed = false,
}) {
  const { t, lang } = useLang()
  const { token } = useAuth()
  const { data, loading, error } = useApi(
    lesson ? `/lessons/${lesson.slug}` : null,
    { enabled: Boolean(lesson) },
  )

  useEffect(() => {
    if (!lesson?.id || !token) return
    apiRequest(`/me/lessons/${lesson.id}/view`, {
      method: 'POST',
      token,
    }).catch(() => {})
  }, [lesson?.id, token])

  useEffect(() => {
    if (!lesson) return undefined

    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [lesson, onClose])

  if (!lesson) return null

  const detail = data?.lesson
  const title =
    detail?.title?.[lang] ||
    detail?.title?.fr ||
    lesson.title?.[lang] ||
    lesson.title?.fr ||
    ''
  const body =
    detail?.body?.[lang] || detail?.body?.fr || detail?.body?.ar || ''
  const summary =
    detail?.summary?.[lang] ||
    detail?.summary?.fr ||
    lesson.summary?.[lang] ||
    lesson.summary?.fr ||
    ''
  const sources = Array.isArray(detail?.sources) ? detail.sources : []

  return (
    <div
      className="lesson-modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="lesson-modal-box">
        <div className="lesson-modal-head">
          <span className="chip">{categoryLabel(t, lesson.category)}</span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label={t('common.close') || 'Fermer'}
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <h2>{title}</h2>
        <p className="lesson-modal-summary">{summary}</p>

        {loading && (
          <p className="lesson-modal-loading">
            <span className="spinner small" /> {t('common.loading')}
          </p>
        )}

        {error && <DashAlert>{error}</DashAlert>}

        {body && <div className="lesson-modal-body">{body}</div>}

        {sources.length > 0 && (
          <div className="lesson-modal-sources">
            <b>{lang === 'ar' ? 'المصادر' : 'Sources'}</b>
            <ul>
              {sources.map((source) => (
                <li key={`${source.url}-${source.title}`}>
                  <Icon name="external" size={13} />
                  <a href={source.url} target="_blank" rel="noreferrer noopener">
                    {source.title}
                    {source.publisher ? ` — ${source.publisher}` : ''}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="lesson-modal-actions">
          <button
            type="button"
            className="btn btn-white btn-sm"
            onClick={() => onFavorite?.(lesson, favorite)}
          >
            <Icon name={favorite ? 'bookmark-check' : 'bookmark'} size={15} />
            {favorite ? t('dash.saved') : t('dash.save')}
          </button>
          {!completed && (
            <button
              type="button"
              className="btn btn-red btn-sm"
              onClick={() => onComplete?.(lesson)}
            >
              <Icon name="check" size={15} /> {t('dash.markComplete')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export function SectionTitle({ icon, title, action }) {
  return (
    <Reveal className="dash-section-title">
      <h2>
        {icon && <Icon name={icon} size={19} />} {title}
      </h2>
      {action}
    </Reveal>
  )
}

export function MiniLink({ to, children }) {
  return (
    <Link to={to} className="dash-mini-link">
      {children} <Icon name="arrow-right" size={14} />
    </Link>
  )
}

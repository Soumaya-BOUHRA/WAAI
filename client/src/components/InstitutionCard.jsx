import { Link } from '../router'
import { useLang } from '../i18n-hooks'
import Icon from './Icon'
import VerificationBadge from './VerificationBadge'
import { pickLocalized, readingLabel } from './institution-utils'

export default function InstitutionCard({ institution, className = '' }) {
  const { lang, t } = useLang()
  const name = pickLocalized(institution.name, lang)
  const tagline = pickLocalized(institution.tagline, lang)
  const href = `/institutions/${institution.slug}`
  const badges = Array.isArray(institution.badges) ? institution.badges : []

  return (
    <article className={`inst-card ${className}`.trim()}>
      <Link to={href} className="inst-card-main" aria-label={name}>
        <span className="inst-icon">
          <Icon name={institution.icon || 'landmark'} size={26} />
        </span>
        <h3>{name}</h3>
        {lang !== 'ar' && institution.name?.ar ? (
          <div className="ar">{institution.name.ar}</div>
        ) : null}
        <p>{tagline}</p>
        <span className="inst-card-meta">
          <span>
            <Icon name="clock" size={14} /> {readingLabel(institution.readingMinutes, lang)}
          </span>
          <VerificationBadge institution={institution} />
        </span>
      </Link>

      {badges.length ? (
        <div className="chips inst-card-badges">
          {badges.map((badge) => (
            <Link
              key={badge.slug}
              to={`${href}#topic-${badge.slug}`}
              className="chip chip-link"
            >
              {pickLocalized(badge.label, lang)}
            </Link>
          ))}
        </div>
      ) : null}

      <span className="inst-btn" aria-hidden="true">
        {t('inst.open')} →
      </span>
    </article>
  )
}

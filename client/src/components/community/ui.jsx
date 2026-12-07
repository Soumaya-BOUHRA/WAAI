import { useEffect, useRef, useState } from 'react'
import Icon from '../Icon'
import { useInView } from '../../ui-hooks'
import { initialsOf } from '../../community/data'

export function Avatar({ name, color = '#6C63FF', src, size = 40, online = false, className = '' }) {
  return (
    <span
      className={`w-avatar ${className}`.trim()}
      style={{
        width: size,
        height: size,
        background: src ? undefined : `linear-gradient(135deg, ${color}, ${shade(color, -18)})`,
        fontSize: Math.max(11, Math.round(size * 0.38)),
      }}
      title={name}
    >
      {src ? (
        <img src={src} alt={name || 'WAAI'} loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <span>{initialsOf(name)}</span>
      )}
      {online ? <i className="w-online-dot" aria-hidden="true" /> : null}
    </span>
  )
}

function shade(hex, percent) {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return hex
  const num = parseInt(clean, 16)
  const r = Math.max(0, Math.min(255, (num >> 16) + percent))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0x00ff) + percent))
  const b = Math.max(0, Math.min(255, (num & 0x0000ff) + percent))
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`
}

export function Badge({ children, tone = 'default', icon, className = '' }) {
  return (
    <span className={`w-badge w-badge-${tone} ${className}`.trim()}>
      {icon ? <Icon name={icon} size={12} /> : null}
      {children}
    </span>
  )
}

export function DemoBadge({ label = 'Aperçu' }) {
  return (
    <span className="w-demo-badge" title="Données de démonstration — API communautaire à connecter">
      <Icon name="info" size={11} />
      {label}
    </span>
  )
}

export function IconButton({ icon, label, onClick, active = false, size = 18, className = '', ...rest }) {
  return (
    <button
      type="button"
      className={`w-icon-btn ${active ? 'is-active' : ''} ${className}`.trim()}
      onClick={onClick}
      aria-label={label}
      title={label}
      {...rest}
    >
      <Icon name={icon} size={size} />
    </button>
  )
}

export function EmptyState({ icon = 'sparkles', title, description, action }) {
  return (
    <div className="w-empty">
      <span className="w-empty-icon">
        <Icon name={icon} size={26} />
      </span>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  )
}

export function Skeleton({ className = '', lines = 1 }) {
  if (lines > 1) {
    return (
      <div className={`w-skeleton-group ${className}`.trim()} aria-hidden="true">
        {Array.from({ length: lines }).map((_, index) => (
          <span className="w-skeleton" key={index} />
        ))}
      </div>
    )
  }
  return <span className={`w-skeleton ${className}`.trim()} aria-hidden="true" />
}

export function SectionTitle({ icon, title, action, description }) {
  return (
    <div className="w-section-title">
      <div>
        <h2>
          {icon ? <Icon name={icon} size={18} /> : null}
          {title}
        </h2>
        {description ? <p>{description}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function Segmented({ options, value, onChange, ariaLabel }) {
  return (
    <div className="w-segmented" role="tablist" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="tab"
          aria-selected={value === option.id}
          className={value === option.id ? 'is-active' : ''}
          onClick={() => onChange(option.id)}
        >
          {option.icon ? <Icon name={option.icon} size={14} /> : null}
          {option.label}
          {typeof option.count === 'number' ? (
            <span className="w-segmented-count">{option.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  )
}

export function Menu({ items, label = 'Plus d’options', icon = 'more-horizontal', align = 'end' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onDown = (event) => {
      if (!ref.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="w-menu" ref={ref}>
      <IconButton icon={icon} label={label} onClick={() => setOpen((value) => !value)} active={open} />
      {open ? (
        <div className={`w-menu-pop ${align === 'start' ? 'start' : ''}`} role="menu">
          {items.map((item, index) =>
            item.divider ? (
              <span className="w-menu-divider" key={`d-${index}`} />
            ) : (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                className={item.danger ? 'danger' : ''}
                onClick={() => {
                  setOpen(false)
                  item.onClick?.()
                }}
              >
                {item.icon ? <Icon name={item.icon} size={15} /> : null}
                {item.label}
              </button>
            ),
          )}
        </div>
      ) : null}
    </div>
  )
}

export function ProgressBar({ value = 0, label }) {
  const safe = Math.max(0, Math.min(100, Number(value) || 0))
  const [ref, inView] = useInView({ threshold: 0.3 })
  return (
    <div className="w-progress">
      {label ? (
        <div className="w-progress-label">
          <span>{label}</span>
          <b>{safe}%</b>
        </div>
      ) : null}
      <div
        ref={ref}
        className="w-progress-track"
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

export function CommunityGlyph({ icon = 'landmark', color = '#6C63FF', size = 44, radius = 14 }) {
  return (
    <span
      className="w-community-glyph"
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(135deg, ${color}, ${shade(color, -26)})`,
      }}
    >
      <Icon name={icon} size={Math.round(size * 0.46)} />
    </span>
  )
}

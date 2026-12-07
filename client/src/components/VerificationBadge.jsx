import { useLang } from '../i18n-hooks'
import { institutionVerification } from '../verification'
import Icon from './Icon'

const CONFIG = {
  draft: { icon: 'file-text', className: 'b-draft', labelKey: 'inst.status.draft' },
  pending: { icon: 'alert', className: 'b-tromp', labelKey: 'inst.status.pending' },
  verified: {
    icon: 'shield-check',
    className: 'b-vrai',
    labelKey: 'inst.status.verified',
  },
}

export default function VerificationBadge({ institution, className = '' }) {
  const { t } = useLang()
  const state = institutionVerification(institution)
  const config = CONFIG[state] || CONFIG.pending

  return (
    <span className={`badge ${config.className} ${className}`.trim()}>
      <Icon name={config.icon} size={12} /> {t(config.labelKey)}
    </span>
  )
}

export function VerificationSummary({ items = [], className = '' }) {
  const { t } = useLang()
  if (!items.length) return null

  const counts = { draft: 0, pending: 0, verified: 0 }
  for (const item of items) {
    const state = institutionVerification(item)
    if (counts[state] === undefined) counts.pending += 1
    else counts[state] += 1
  }

  const state =
    counts.pending > 0 ? 'pending' : counts.verified > 0 ? 'verified' : 'draft'
  const config = CONFIG[state]

  return (
    <span className={`badge ${config.className} ${className}`.trim()}>
      <Icon name={config.icon} size={14} /> {t(config.labelKey)}
    </span>
  )
}

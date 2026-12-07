import { Link } from '../../router'
import { categoryById, formatCount } from '../../community/data'
import { useCT } from '../../community/i18n'
import { Reveal } from '../../ui'
import Icon from '../Icon'
import { CommunityGlyph, DemoBadge } from './ui'

export default function CommunityCard({ community, joined, onJoin, delay = 0 }) {
  const ct = useCT()
  const category = categoryById(community.category)

  return (
    <Reveal as="article" className="w-community-card" delay={delay}>
      <div
        className="w-community-banner"
        style={{ background: `linear-gradient(135deg, ${community.color}, #0B0F19)` }}
      >
        <span className="w-community-category">
          {category.emoji} {ct(category.label, category.labelAr)}
        </span>
        {community.featured ? (
          <span className="w-community-featured">
            <Icon name="star" size={11} /> {ct('Populaire', 'شائع')}
          </span>
        ) : null}
      </div>

      <div className="w-community-card-body">
        <div className="w-community-card-head">
          <CommunityGlyph icon={community.icon} color={community.color} size={48} radius={14} />
          <div className="w-community-card-title">
            <Link to={`/communaute/c/${community.slug}`}>
              <h3>{community.name}</h3>
            </Link>
            <span className="w-community-members">
              <Icon name="users" size={13} /> {formatCount(community.members)} {ct('membres', 'عضو')}
              <i className="w-dot-online" /> {formatCount(community.online)} {ct('en ligne', 'متصل')}
            </span>
          </div>
        </div>

        <p className="w-community-desc">{community.description}</p>

        <div className="w-tags">
          {community.tags.map((tag) => (
            <span key={tag} className="w-tag">
              #{tag}
            </span>
          ))}
        </div>

        <div className="w-community-card-foot">
          <button
            type="button"
            className={`w-btn ${joined ? 'w-btn-ghost' : 'w-btn-primary'}`.trim()}
            onClick={() => onJoin(community.slug)}
          >
            <Icon name={joined ? 'check' : 'plus'} size={15} />
            {joined ? ct('Membre', 'عضو') : ct('Rejoindre', 'انضم')}
          </button>
          <Link to={`/communaute/c/${community.slug}`} className="w-btn w-btn-ghost">
            {ct('Aperçu', 'معاينة')} <Icon name="arrow-right" size={14} />
          </Link>
          <DemoBadge label={ct('Démo', 'تجريبي')} />
        </div>
      </div>
    </Reveal>
  )
}

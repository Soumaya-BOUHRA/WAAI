import { useState } from 'react'
import { Link } from '../../router'
import { useNavigate } from '../../router-hooks'
import { useCommunity } from '../../community/store-hooks'
import { formatCount } from '../../community/data'
import { useCT } from '../../community/i18n'
import Icon from '../Icon'
import { Avatar, CommunityGlyph, IconButton } from './ui'

export default function CommunitySidebar({ community, activeChannel, onClose }) {
  const ct = useCT()
  const { isJoined, toggleJoin } = useCommunity()
  const [collapsed, setCollapsed] = useState(() => new Set())
  const [query, setQuery] = useState('')
  const joined = isJoined(community.slug)

  const toggleGroup = (label) => {
    setCollapsed((current) => {
      const next = new Set(current)
      if (next.has(label)) next.delete(label)
      else next.add(label)
      return next
    })
  }

  const filtered = community.channels
    .map((groupItem) => ({
      ...groupItem,
      channels: query.trim()
        ? groupItem.channels.filter((channel) =>
            channel.name.toLowerCase().includes(query.trim().toLowerCase()),
          )
        : groupItem.channels,
    }))
    .filter((groupItem) => groupItem.channels.length)

  return (
    <div className="w-channel-sidebar">
      <div className="w-community-head">
        <Link to={`/communaute/c/${community.slug}`} className="w-community-head-main" onClick={onClose}>
          <CommunityGlyph icon={community.icon} color={community.color} size={40} radius={12} />
          <div>
            <b>{community.name}</b>
            <small>
              <span className="w-dot-online" /> {formatCount(community.online)} {ct('en ligne', 'متصل')}
            </small>
          </div>
        </Link>
        <IconButton icon="x" label={ct('Fermer', 'إغلاق')} className="w-mobile-close" onClick={onClose} />
      </div>

      <div className="w-channel-search">
        <Icon name="search" size={14} />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={ct('Rechercher un salon', 'ابحث عن قناة')}
          aria-label={ct('Rechercher un salon', 'ابحث عن قناة')}
        />
      </div>

      <nav className="w-channel-list" aria-label={ct('Salons', 'القنوات')}>
        {filtered.map((groupItem) => {
          const isCollapsed = collapsed.has(groupItem.label)
          return (
            <div className="w-channel-group" key={groupItem.label}>
              <button
                type="button"
                className="w-channel-group-head"
                onClick={() => toggleGroup(groupItem.label)}
                aria-expanded={!isCollapsed}
              >
                <Icon name={isCollapsed ? 'chevron-right' : 'chevron-down'} size={12} />
                {groupItem.label}
              </button>
              {!isCollapsed ? (
                <ul>
                  {groupItem.channels.map((channel) => {
                    const isActive = activeChannel === channel.slug
                    return (
                      <li key={channel.slug}>
                        <Link
                          to={`/communaute/c/${community.slug}/${channel.slug}`}
                          className={isActive ? 'is-active' : ''}
                          onClick={onClose}
                        >
                          <Icon
                            name={
                              channel.kind === 'announcements'
                                ? 'megaphone'
                                : channel.kind === 'forum'
                                  ? 'message-square'
                                  : channel.kind === 'learning'
                                    ? 'graduation-cap'
                                    : channel.kind === 'resources'
                                      ? 'book'
                                      : channel.kind === 'polls'
                                        ? 'trending-up'
                                        : channel.kind === 'ideas'
                                          ? 'lightbulb'
                                          : channel.kind === 'initiatives'
                                            ? 'users'
                                            : channel.kind === 'rules'
                                              ? 'shield-check'
                                              : 'hash'
                            }
                            size={15}
                          />
                          <span>{channel.name}</span>
                          {channel.unread ? <i className="w-unread-dot" /> : null}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : null}
            </div>
          )
        })}
        {!filtered.length ? (
          <p className="w-channel-empty">{ct('Aucun salon trouvé.', 'لا توجد قناة.')}</p>
        ) : null}
      </nav>

      <div className="w-channel-foot">
        <button
          type="button"
          className={`w-join-btn ${joined ? 'is-joined' : ''}`.trim()}
          onClick={() => toggleJoin(community.slug)}
        >
          <Icon name={joined ? 'check' : 'plus'} size={15} />
          {joined ? ct('Membre', 'عضو') : ct('Rejoindre', 'انضم')}
        </button>
        <Link to={`/communaute/c/${community.slug}`} className="w-channel-foot-link" onClick={onClose}>
          <Icon name="info" size={14} /> {ct('À propos', 'حول')}
        </Link>
      </div>
    </div>
  )
}

export function ForumSidebar({ active, onClose }) {
  const ct = useCT()
  const navigate = useNavigate()
  const categories = [
    { id: 'all', icon: 'layout-grid', fr: 'Toutes les discussions', ar: 'كل النقاشات' },
    { id: 'unanswered', icon: 'circle', fr: 'Sans réponse', ar: 'بدون رد' },
    { id: 'answered', icon: 'check', fr: 'Résolues', ar: 'تم حلها' },
    { id: 'popular', icon: 'flame', fr: 'Populaires', ar: 'شائعة' },
    { id: 'civic', icon: 'landmark', fr: 'Droits civiques', ar: 'الحقوق المدنية' },
    { id: 'learning', icon: 'graduation-cap', fr: 'Apprentissage', ar: 'التعلم' },
  ]
  return (
    <div className="w-channel-sidebar w-forum-sidebar">
      <div className="w-community-head">
        <div className="w-community-head-main">
          <span className="w-forum-mark">
            <Icon name="message-square" size={20} />
          </span>
          <div>
            <b>{ct('Forum WAAI', 'منتدى وعي')}</b>
            <small>{ct('Questions & réponses', 'أسئلة وأجوبة')}</small>
          </div>
        </div>
        <IconButton icon="x" label={ct('Fermer', 'إغلاق')} className="w-mobile-close" onClick={onClose} />
      </div>
      <nav className="w-channel-list" aria-label={ct('Catégories', 'الفئات')}>
        <div className="w-channel-group">
          <span className="w-channel-group-head static">{ct('CATÉGORIES', 'الفئات')}</span>
          <ul>
            {categories.map((category) => (
              <li key={category.id}>
                <a
                  href={`/communaute/forum?filter=${category.id}`}
                  className={active === category.id ? 'is-active' : ''}
                  onClick={(event) => {
                    event.preventDefault()
                    onClose?.()
                    navigate(`/communaute/forum?filter=${category.id}`)
                  }}
                >
                  <Icon name={category.icon} size={15} />
                  <span>{ct(category.fr, category.ar)}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <div className="w-channel-foot">
        <Link to="/communaute/forum/nouveau" className="w-join-btn">
          <Icon name="plus" size={15} /> {ct('Nouvelle question', 'سؤال جديد')}
        </Link>
      </div>
    </div>
  )
}

export function MembersSidebar({ community, onClose }) {
  const ct = useCT()
  return (
    <div className="w-channel-sidebar">
      <div className="w-community-head">
        <div className="w-community-head-main">
          <CommunityGlyph icon={community.icon} color={community.color} size={40} radius={12} />
          <div>
            <b>{community.name}</b>
            <small>{ct('Membres', 'الأعضاء')}</small>
          </div>
        </div>
        <IconButton icon="x" label={ct('Fermer', 'إغلاق')} className="w-mobile-close" onClick={onClose} />
      </div>
      <nav className="w-channel-list" aria-label={ct('Membres', 'الأعضاء')}>
        <div className="w-channel-group">
          <span className="w-channel-group-head static">
            {ct('MEMBRES', 'الأعضاء')} — {formatCount(community.members)}
          </span>
          <ul className="w-member-list">
            {(community.membersSample || []).map((member) => (
              <li key={member.name}>
                <span className="w-member-row">
                  <Avatar name={member.name} color={member.color} size={26} online />
                  <span>
                    <b>{member.name}</b>
                    <small>{member.role}</small>
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <div className="w-channel-foot">
        <Link to={`/communaute/c/${community.slug}`} className="w-channel-foot-link" onClick={onClose}>
          <Icon name="info" size={14} /> {ct('Voir la communauté', 'عرض المجتمع')}
        </Link>
      </div>
    </div>
  )
}

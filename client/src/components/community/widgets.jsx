import { Link } from '../../router'
import { Reveal } from '../../ui'
import { useCommunity } from '../../community/store-hooks'
import {
  communities,
  formatCount,
  trendingTopics,
  getCommunity,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import Icon from '../Icon'
import { Avatar, CommunityGlyph, DemoBadge } from './ui'

export function SuggestedCommunities({ exclude = [], limit = 3, title, delay = 0 }) {
  const ct = useCT()
  const { isJoined, toggleJoin } = useCommunity()
  const list = communities
    .filter((item) => !exclude.includes(item.slug))
    .slice(0, limit)

  return (
    <Reveal as="section" className="w-widget" delay={delay}>
      <div className="w-widget-head">
        <h3>
          <Icon name="compass" size={16} /> {title || ct('Communautés suggérées', 'مجتمعات مقترحة')}
        </h3>
        <Link to="/communaute/decouvrir">{ct('Tout voir', 'عرض الكل')}</Link>
      </div>
      <ul className="w-suggest-list">
        {list.map((community) => {
          const joined = isJoined(community.slug)
          return (
            <li key={community.slug}>
              <Link to={`/communaute/c/${community.slug}`} className="w-suggest-main">
                <CommunityGlyph icon={community.icon} color={community.color} size={38} radius={11} />
                <span>
                  <b>{community.name}</b>
                  <small>
                    {formatCount(community.members)} {ct('membres', 'عضو')}
                  </small>
                </span>
              </Link>
              <button
                type="button"
                className={`w-mini-btn ${joined ? 'is-joined' : ''}`.trim()}
                onClick={() => toggleJoin(community.slug)}
              >
                {joined ? ct('Membre', 'عضو') : ct('Rejoindre', 'انضم')}
              </button>
            </li>
          )
        })}
      </ul>
    </Reveal>
  )
}

export function TrendingTopics({ delay = 0 }) {
  const ct = useCT()
  return (
    <Reveal as="section" className="w-widget" delay={delay}>
      <div className="w-widget-head">
        <h3>
          <Icon name="flame" size={16} /> {ct('Tendances', 'الرائج')}
        </h3>
        <DemoBadge label={ct('Démo', 'تجريبي')} />
      </div>
      <ul className="w-trend-list">
        {trendingTopics.map((topic) => (
          <li key={topic.tag}>
            <Link to={`/communaute/recherche?q=${encodeURIComponent(topic.tag)}`}>
              <span>#{topic.tag}</span>
              <small>{formatCount(topic.count)}</small>
            </Link>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export function AIAssistantCard({ delay = 0 }) {
  const ct = useCT()
  return (
    <Reveal as="section" className="w-widget w-ai-widget" delay={delay}>
      <div className="w-ai-orb">
        <Icon name="sparkles" size={20} />
      </div>
      <h3>{ct('Assistant citoyen WAAI', 'مساعد وعي المواطن')}</h3>
      <p>
        {ct(
          'Une question sur tes droits, une institution ou une démarche ? Demande à l’assistant.',
          'سؤال حول حقوقك أو مؤسسة أو إجراء؟ اسأل المساعد.',
        )}
      </p>
      <Link to="/communaute/assistant" className="w-btn w-btn-primary full">
        <Icon name="message" size={15} /> {ct('Poser une question', 'اطرح سؤالاً')}
      </Link>
    </Reveal>
  )
}

export function CommunityGuide({ community, delay = 0 }) {
  const ct = useCT()
  if (!community) return null
  return (
    <Reveal as="section" className="w-widget" delay={delay}>
      <div className="w-widget-head">
        <h3>
          <Icon name="shield-check" size={16} /> {ct('Règles de la communauté', 'قواعد المجتمع')}
        </h3>
      </div>
      <ol className="w-rule-list">
        {community.rules.slice(0, 3).map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
      <Link to={`/communaute/c/${community.slug}/community-rules`} className="w-widget-link">
        {ct('Lire toutes les règles', 'اقرأ كل القواعد')} <Icon name="arrow-right" size={13} />
      </Link>
    </Reveal>
  )
}

export function OnlineMembers({ community, limit = 5, delay = 0 }) {
  const ct = useCT()
  if (!community) return null
  return (
    <Reveal as="section" className="w-widget" delay={delay}>
      <div className="w-widget-head">
        <h3>
          <Icon name="users" size={16} /> {ct('En ligne', 'متصل')}
        </h3>
        <span className="w-widget-count">{formatCount(community.online)}</span>
      </div>
      <ul className="w-online-list">
        {(community.membersSample || []).slice(0, limit).map((member) => (
          <li key={member.name}>
            <Avatar name={member.name} color={member.color} size={26} online />
            <span>
              <b>{member.name}</b>
              <small>{member.role}</small>
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

export function MiniCommunityCard({ slug }) {
  const community = getCommunity(slug)
  if (!community) return null
  return (
    <Link to={`/communaute/c/${community.slug}`} className="w-mini-community">
      <CommunityGlyph icon={community.icon} color={community.color} size={30} radius={9} />
      <span>{community.name}</span>
    </Link>
  )
}

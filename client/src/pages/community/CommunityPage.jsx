import { useState } from 'react'
import { Link } from '../../router'
import { useLocation } from '../../router-hooks'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import {
  categoryById,
  feedPosts,
  formatCount,
  getCommunity,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import CommunitySidebar from '../../components/community/CommunitySidebar'
import { PostCard } from '../../components/community/feed'
import {
  Avatar,
  Badge,
  CommunityGlyph,
  DemoBadge,
  EmptyState,
  Menu,
  Segmented,
} from '../../components/community/ui'
import {
  AIAssistantCard,
  CommunityGuide,
  OnlineMembers,
  SuggestedCommunities,
} from '../../components/community/widgets'
import Icon from '../../components/Icon'

const KIND_ICON = {
  chat: 'hash',
  announcements: 'megaphone',
  rules: 'shield-check',
  forum: 'message-square',
  resources: 'book',
  learning: 'graduation-cap',
  quizzes: 'brain',
  polls: 'trending-up',
  ideas: 'lightbulb',
  initiatives: 'users',
}

function ChannelGrid({ community }) {
  return (
    <div className="w-channel-grid">
      {community.channels.map((groupItem) => (
        <section className="w-channel-grid-group" key={groupItem.label}>
          <h3>{groupItem.label}</h3>
          <ul>
            {groupItem.channels.map((channel) => (
              <li key={channel.slug}>
                <Link to={`/communaute/c/${community.slug}/${channel.slug}`}>
                  <span className="w-channel-grid-icon">
                    <Icon name={KIND_ICON[channel.kind] || 'hash'} size={16} />
                  </span>
                  <span>
                    <b>#{channel.name}</b>
                    <small>{channel.description}</small>
                  </span>
                  <Icon name="chevron-right" size={15} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

export default function CommunityPage({ slug }) {
  const ct = useCT()
  const { search } = useLocation()
  const { notify } = useUI()
  const { isJoined, toggleJoin, isLiked, toggleLikedPost, isSaved, toggleSavedPost } = useCommunity()
  const community = getCommunity(slug)
  const initialTab = new URLSearchParams(search).get('tab') || 'overview'
  const [tab, setTab] = useState(initialTab)

  if (!community) {
    return (
      <CommunityLayout title={ct('Communauté introuvable', 'المجتمع غير موجود')}>
        <EmptyState
          icon="compass"
          title={ct('Cette communauté n’existe pas', 'هذا المجتمع غير موجود')}
          description={ct('Elle a peut-être été déplacée.', 'ربما تم نقله.')}
          action={<Link to="/communaute/decouvrir" className="w-btn w-btn-primary">{ct('Découvrir', 'استكشف')}</Link>}
        />
      </CommunityLayout>
    )
  }

  const category = categoryById(community.category)
  const joined = isJoined(community.slug)
  const posts = feedPosts.filter((post) => post.community === community.slug)

  const join = () => {
    const next = toggleJoin(community.slug)
    notify(
      next
        ? ct('Communauté rejointe (aperçu local).', 'تم الانضمام للمجتمع (معاينة محلية).')
        : ct('Tu as quitté la communauté (aperçu local).', 'لقد غادرت المجتمع (معاينة محلية).'),
    )
  }

  const secondary = <CommunitySidebar community={community} />

  const rightRail = (
    <>
      <OnlineMembers community={community} limit={6} />
      <CommunityGuide community={community} />
      <SuggestedCommunities exclude={[community.slug]} limit={3} />
      <AIAssistantCard />
    </>
  )

  const tabs = [
    { id: 'overview', label: ct('Vue d’ensemble', 'نظرة عامة'), icon: 'layout-grid' },
    { id: 'posts', label: ct('Publications', 'المنشورات'), icon: 'file-text', count: posts.length },
    { id: 'channels', label: ct('Salons', 'القنوات'), icon: 'hash' },
    { id: 'members', label: ct('Membres', 'الأعضاء'), icon: 'users' },
    { id: 'about', label: ct('À propos', 'حول'), icon: 'info' },
  ]

  return (
    <CommunityLayout
      active="my"
      title={community.name}
      secondary={secondary}
      secondaryLabel={ct('Salons', 'القنوات')}
      rightRail={rightRail}
    >
      <header className="w-community-profile">
        <div
          className="w-community-banner-lg"
          style={{ background: `linear-gradient(120deg, ${community.color}, #0B0F19 85%)` }}
        >
          <span className="w-community-category">
            {category.emoji} {ct(category.label, category.labelAr)}
          </span>
        </div>

        <div className="w-community-profile-body">
          <div className="w-community-profile-id">
            <span className="w-community-profile-glyph">
              <CommunityGlyph icon={community.icon} color={community.color} size={78} radius={20} />
            </span>
            <div className="w-community-profile-title">
              <h1>
                {community.name} <DemoBadge label={ct('Démo', 'تجريبي')} />
              </h1>
              <p>{community.description}</p>
              <div className="w-community-profile-meta">
                <span><Icon name="users" size={14} /> {formatCount(community.members)} {ct('membres', 'عضو')}</span>
                <span><i className="w-dot-online" /> {formatCount(community.online)} {ct('en ligne', 'متصل')}</span>
                <span><Icon name="message-square" size={14} /> {posts.length + 128} {ct('discussions', 'نقاش')}</span>
              </div>
            </div>
          </div>

          <div className="w-community-profile-actions">
            <button type="button" className={`w-btn ${joined ? 'w-btn-ghost' : 'w-btn-primary'}`.trim()} onClick={join}>
              <Icon name={joined ? 'check' : 'plus'} size={15} />
              {joined ? ct('Membre', 'عضو') : ct('Rejoindre', 'انضم')}
            </button>
            <Link to="/communaute/assistant" className="w-btn w-btn-ghost">
              <Icon name="sparkles" size={15} /> {ct('Demander à l’IA', 'اسأل الذكاء')}
            </Link>
            <Menu
              items={[
                { label: ct('Copier le lien', 'نسخ الرابط'), icon: 'link' },
                { label: ct('Partager', 'مشاركة'), icon: 'external' },
                { divider: true },
                { label: ct('Signaler', 'إبلاغ'), icon: 'alert', danger: true },
              ]}
            />
          </div>
        </div>

        <div className="w-community-tabs">
          <Segmented
            options={tabs}
            value={tab}
            onChange={setTab}
            ariaLabel={ct('Sections de la communauté', 'أقسام المجتمع')}
          />
        </div>
      </header>

      {tab === 'overview' ? (
        <div className="w-profile-grid">
          <section className="w-card">
            <h2><Icon name="info" size={17} /> {ct('À propos', 'حول')}</h2>
            <p>{community.description}</p>
            <div className="w-tags">
              {community.tags.map((tag) => <span key={tag} className="w-tag">#{tag}</span>)}
            </div>
            <div className="w-profile-facts">
              <span><b>{formatCount(community.members)}</b> {ct('membres', 'عضو')}</span>
              <span><b>{community.channels.reduce((sum, group) => sum + group.channels.length, 0)}</b> {ct('salons', 'قناة')}</span>
              <span><b>{formatCount(community.online)}</b> {ct('en ligne', 'متصل')}</span>
            </div>
          </section>

          <section className="w-card">
            <h2><Icon name="shield-check" size={17} /> {ct('Règles', 'القواعد')}</h2>
            <ol className="w-rule-list">
              {community.rules.slice(0, 4).map((rule) => <li key={rule}>{rule}</li>)}
            </ol>
            <Link to={`/communaute/c/${community.slug}/community-rules`} className="w-widget-link">
              {ct('Toutes les règles', 'كل القواعد')} <Icon name="arrow-right" size={13} />
            </Link>
          </section>

          <section className="w-card w-card-wide">
            <div className="w-card-head">
              <h2><Icon name="hash" size={17} /> {ct('Salons', 'القنوات')}</h2>
              <button type="button" className="w-widget-link" onClick={() => setTab('channels')}>
                {ct('Tout voir', 'عرض الكل')} <Icon name="arrow-right" size={13} />
              </button>
            </div>
            <div className="w-channel-preview">
              {community.channels.slice(0, 3).map((groupItem) => (
                <div key={groupItem.label}>
                  <h4>{groupItem.label}</h4>
                  {groupItem.channels.slice(0, 3).map((channel) => (
                    <Link key={channel.slug} to={`/communaute/c/${community.slug}/${channel.slug}`}>
                      <Icon name={KIND_ICON[channel.kind] || 'hash'} size={14} />
                      {channel.name}
                    </Link>
                  ))}
                </div>
              ))}
            </div>
          </section>

          <section className="w-card w-card-wide">
            <div className="w-card-head">
              <h2><Icon name="file-text" size={17} /> {ct('Publications récentes', 'منشورات حديثة')}</h2>
              <button type="button" className="w-widget-link" onClick={() => setTab('posts')}>
                {ct('Tout voir', 'عرض الكل')} <Icon name="arrow-right" size={13} />
              </button>
            </div>
            {posts.length ? (
              <div className="w-feed">
                {posts.slice(0, 2).map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    liked={isLiked(post.id)}
                    saved={isSaved(post.id)}
                    onLike={(id) => { toggleLikedPost(id); notify(ct('Réaction locale (aperçu).', 'تفاعل محلي (معاينة).')) }}
                    onSave={(id) => { toggleSavedPost(id); notify(ct('Sauvegarde locale (aperçu).', 'حفظ محلي (معاينة).')) }}
                  />
                ))}
              </div>
            ) : (
              <EmptyState icon="file-text" title={ct('Aucune publication', 'لا منشورات')} />
            )}
          </section>
        </div>
      ) : null}

      {tab === 'posts' ? (
        <div className="w-feed">
          {posts.length ? (
            posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                liked={isLiked(post.id)}
                saved={isSaved(post.id)}
                onLike={(id) => { toggleLikedPost(id); notify(ct('Réaction locale (aperçu).', 'تفاعل محلي (معاينة).')) }}
                onSave={(id) => { toggleSavedPost(id); notify(ct('Sauvegarde locale (aperçu).', 'حفظ محلي (معاينة).')) }}
              />
            ))
          ) : (
            <EmptyState icon="file-text" title={ct('Aucune publication', 'لا منشورات')} description={ct('Les publications de cette communauté apparaîtront ici.', 'ستظهر منشورات هذا المجتمع هنا.')} />
          )}
        </div>
      ) : null}

      {tab === 'channels' ? <ChannelGrid community={community} /> : null}

      {tab === 'members' ? (
        <div className="w-members-page">
          <section className="w-card">
            <h2><Icon name="shield-check" size={17} /> {ct('Modérateurs', 'المشرفون')}</h2>
            <div className="w-member-grid">
              {community.moderators.map((member) => (
                <div key={member.name} className="w-member-card">
                  <Avatar name={member.name} color={member.color} size={44} online />
                  <div>
                    <b>{member.name}</b>
                    <small>{member.role}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
          <section className="w-card">
            <h2><Icon name="users" size={17} /> {ct('Membres', 'الأعضاء')} — {formatCount(community.members)}</h2>
            <div className="w-member-grid">
              {community.membersSample.map((member) => (
                <div key={member.name} className="w-member-card">
                  <Avatar name={member.name} color={member.color} size={44} />
                  <div>
                    <b>{member.name}</b>
                    <small>{member.role}</small>
                  </div>
                </div>
              ))}
            </div>
            <DemoBadge label={ct('Échantillon de démonstration', 'عينة تجريبية')} />
          </section>
        </div>
      ) : null}

      {tab === 'about' ? (
        <div className="w-profile-grid">
          <section className="w-card w-card-wide">
            <h2><Icon name="info" size={17} /> {ct('À propos de', 'حول')} {community.name}</h2>
            <p>{community.description}</p>
            <div className="w-profile-facts">
              <span><b>{ct('Catégorie', 'الفئة')}</b> {ct(category.label, category.labelAr)}</span>
              <span><b>{ct('Membres', 'الأعضاء')}</b> {formatCount(community.members)}</span>
              <span><b>{ct('En ligne', 'متصل')}</b> {formatCount(community.online)}</span>
            </div>
            <div className="w-tags">
              {community.tags.map((tag) => <Badge key={tag} tone="default">#{tag}</Badge>)}
            </div>
          </section>
          <section className="w-card">
            <h2><Icon name="shield-check" size={17} /> {ct('Règles complètes', 'القواعد الكاملة')}</h2>
            <ol className="w-rule-list">
              {community.rules.map((rule) => <li key={rule}>{rule}</li>)}
            </ol>
          </section>
          <section className="w-card">
            <h2><Icon name="info" size={17} /> {ct('Statut des données', 'حالة البيانات')}</h2>
            <p className="w-muted">
              {ct(
                'Cette communauté est une démonstration frontend. Les adhésions sont locales jusqu’à la connexion de l’API communautaire.',
                'هذا المجتمع معاينة أمامية. العضويات محلية حتى ربط واجهة المجتمع.',
              )}
            </p>
            <DemoBadge label={ct('Données de démonstration', 'بيانات تجريبية')} />
          </section>
        </div>
      ) : null}
    </CommunityLayout>
  )
}

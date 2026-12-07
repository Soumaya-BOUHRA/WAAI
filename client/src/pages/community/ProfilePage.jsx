import { useState } from 'react'
import { Link } from '../../router'
import { useAuth, useApi } from '../../auth-hooks'
import { useCommunity } from '../../community/store-hooks'
import { formatDate } from '../../api'
import { useLang } from '../../i18n-hooks'
import { communities, feedPosts, formatCount } from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { PostCard } from '../../components/community/feed'
import {
  Avatar,
  Badge,
  CommunityGlyph,
  DemoBadge,
  EmptyState,
  ProgressBar,
  Segmented,
  Skeleton,
} from '../../components/community/ui'
import { AIAssistantCard, SuggestedCommunities } from '../../components/community/widgets'
import Icon from '../../components/Icon'

export default function ProfilePage() {
  const ct = useCT()
  const { lang } = useLang()
  const { user, isAuthenticated } = useAuth()
  const { joined, savedPosts, isLiked, isSaved, toggleLikedPost, toggleSavedPost } = useCommunity()
  const [tab, setTab] = useState('overview')
  const overview = useApi(isAuthenticated ? '/me/overview' : null, { enabled: isAuthenticated })

  if (!isAuthenticated) {
    return (
      <CommunityLayout active="profile" title={ct('Profil', 'الملف الشخصي')}>
        <EmptyState
          icon="user"
          title={ct('Connecte-toi pour voir ton profil', 'سجّل الدخول لرؤية ملفك')}
          description={ct('Ton profil, ta progression et tes communautés sont liés à ton compte WAAI.', 'ملفك وتقدمك ومجتمعاتك مرتبطة بحسابك في وعي.')}
          action={<Link to="/connexion" className="w-btn w-btn-primary">{ct('Se connecter', 'تسجيل الدخول')}</Link>}
        />
      </CommunityLayout>
    )
  }

  const data = overview.data
  const stats = data?.stats
  const achievements = data?.achievements || []
  const earned = achievements.filter((item) => item.earned)
  const displayName = user?.displayName || user?.firstName || user?.name || 'WAAI'
  const myCommunities = communities.filter((community) => joined.has(community.slug))
  const saved = feedPosts.filter((post) => savedPosts.has(post.id))
  const posts = feedPosts.filter((post) => post.author.name === displayName)

  const tabs = [
    { id: 'overview', label: ct('Vue d’ensemble', 'نظرة عامة'), icon: 'layout-grid' },
    { id: 'posts', label: ct('Publications', 'المنشورات'), icon: 'file-text', count: posts.length },
    { id: 'communities', label: ct('Communautés', 'المجتمعات'), icon: 'users', count: myCommunities.length },
    { id: 'saved', label: ct('Sauvegardes', 'المحفوظات'), icon: 'bookmark', count: saved.length },
  ]

  const rightRail = (
    <>
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="star" size={16} /> {ct('Contribution', 'المساهمة')}</h3>
        </div>
        <ul className="w-info-list">
          <li><span>{ct('Leçons terminées', 'دروس مكتملة')}</span><b>{stats?.lessonsCompleted ?? 0}</b></li>
          <li><span>{ct('Quiz complétés', 'اختبارات مكتملة')}</span><b>{stats?.quizzesCompleted ?? 0}</b></li>
          <li><span>{ct('Favoris', 'المفضلة')}</span><b>{stats?.favorites ?? 0}</b></li>
          <li><span>{ct('Meilleur score', 'أفضل نتيجة')}</span><b>{stats?.bestQuizPercentage ?? 0}%</b></li>
        </ul>
        <Link to="/dashboard" className="w-widget-link">{ct('Ouvrir mon tableau de bord', 'افتح لوحة التحكم')} <Icon name="arrow-right" size={13} /></Link>
      </section>
      <SuggestedCommunities exclude={[...joined]} limit={3} />
      <AIAssistantCard />
    </>
  )

  return (
    <CommunityLayout active="profile" title={ct('Profil', 'الملف الشخصي')} rightRail={rightRail}>
      <header className="w-profile-head">
        <div className="w-profile-cover" />
        <div className="w-profile-main">
          <span className="w-profile-avatar">
            <Avatar name={displayName} src={user?.avatarUrl} color="#6C63FF" size={92} online />
          </span>
          <div className="w-profile-identity">
            <h1>{displayName}</h1>
            <p className="w-profile-handle">@{user?.displayName || user?.firstName || 'waai'}</p>
            <p className="w-profile-bio">{user?.bio || ct('Membre de la communauté WAAI.', 'عضو في مجتمع وعي.')}</p>
            <div className="w-profile-tags">
              <Badge tone={user?.role === 'admin' ? 'accent' : user?.role === 'moderator' ? 'warning' : 'default'} icon="badge-check">
                {user?.role === 'admin' ? ct('Admin', 'مسؤول') : user?.role === 'moderator' ? ct('Modérateur', 'مشرف') : ct('Citoyen', 'مواطن')}
              </Badge>
              <span><Icon name="calendar" size={13} /> {ct('Membre depuis', 'عضو منذ')} {formatDate(user?.createdAt, lang)}</span>
            </div>
          </div>
          <div className="w-profile-actions">
            <Link to="/dashboard/profile" className="w-btn w-btn-primary">
              <Icon name="pen" size={15} /> {ct('Modifier le profil', 'تعديل الملف')}
            </Link>
            <Link to="/communaute/parametres" className="w-btn w-btn-ghost">
              <Icon name="settings" size={15} /> {ct('Paramètres', 'الإعدادات')}
            </Link>
          </div>
        </div>

        <div className="w-profile-stats-row">
          <span><b>{formatCount(myCommunities.length)}</b>{ct('Communautés', 'مجتمعات')}</span>
          <span><b>{formatCount(stats?.lessonsCompleted ?? 0)}</b>{ct('Leçons terminées', 'دروس مكتملة')}</span>
          <span><b>{formatCount(earned.length)}</b>{ct('Badges', 'شارات')}</span>
          <span><b>{formatCount(stats?.bestQuizPercentage ?? 0)}%</b>{ct('Meilleur score', 'أفضل نتيجة')}</span>
        </div>

        <div className="w-community-tabs">
          <Segmented options={tabs} value={tab} onChange={setTab} ariaLabel={ct('Sections du profil', 'أقسام الملف')} />
        </div>
      </header>

      {overview.loading ? <Skeleton lines={4} /> : null}

      {tab === 'overview' ? (
        <div className="w-profile-grid">
          <section className="w-card">
            <h2><Icon name="user" size={17} /> {ct('À propos', 'حول')}</h2>
            <p>{user?.bio || ct('Aucune bio pour le moment.', 'لا سيرة ذاتية بعد.')}</p>
            <ul className="w-info-list">
              <li><span>{ct('Email', 'البريد')}</span><b>{user?.email}</b></li>
              <li><span>{ct('Langue', 'اللغة')}</span><b>{user?.language === 'ar' ? 'العربية' : 'Français'}</b></li>
              <li><span>{ct('Fournisseur', 'مزوّد الدخول')}</span><b>{user?.provider === 'google' ? 'Google' : 'Local'}</b></li>
            </ul>
          </section>

          <section className="w-card">
            <h2><Icon name="route" size={17} /> {ct('Progression', 'التقدم')}</h2>
            <ProgressBar value={stats?.lessonsTotal ? Math.round((stats.lessonsCompleted / stats.lessonsTotal) * 100) : 0} label={ct('Leçons', 'الدروس')} />
            <div className="w-profile-facts">
              <span><b>{stats?.lessonsCompleted ?? 0}</b> / {stats?.lessonsTotal ?? 0} {ct('leçons', 'درس')}</span>
              <span><b>{stats?.quizzesCompleted ?? 0}</b> {ct('quiz', 'اختبار')}</span>
            </div>
          </section>

          <section className="w-card w-card-wide">
            <div className="w-card-head">
              <h2><Icon name="medal" size={17} /> {ct('Badges', 'الشارات')}</h2>
              <Link to="/dashboard/badges" className="w-widget-link">{ct('Tout voir', 'عرض الكل')} <Icon name="arrow-right" size={13} /></Link>
            </div>
            {earned.length ? (
              <div className="w-badge-grid">
                {earned.slice(0, 6).map((item) => (
                  <div key={item.id} className="w-badge-item">
                    <span><Icon name={item.icon} size={22} /></span>
                    <b>{item.label?.[lang] || item.label?.fr}</b>
                  </div>
                ))}
              </div>
            ) : (
              <p className="w-muted">{ct('Termine des leçons pour gagner des badges.', 'أكمل الدروس لكسب الشارات.')}</p>
            )}
          </section>

          <section className="w-card w-card-wide">
            <div className="w-card-head">
              <h2><Icon name="users" size={17} /> {ct('Mes communautés', 'مجتمعاتي')}</h2>
              <Link to="/communaute/mes-communautes" className="w-widget-link">{ct('Gérer', 'إدارة')} <Icon name="arrow-right" size={13} /></Link>
            </div>
            {myCommunities.length ? (
              <div className="w-mini-community-list">
                {myCommunities.map((community) => (
                  <Link key={community.slug} to={`/communaute/c/${community.slug}`} className="w-mini-community">
                    <CommunityGlyph icon={community.icon} color={community.color} size={32} radius={9} />
                    <span>{community.name}</span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="w-muted">{ct('Tu n’as rejoint aucune communauté pour l’instant.', 'لم تنضم إلى أي مجتمع بعد.')}</p>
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
                onLike={(id) => toggleLikedPost(id)}
                onSave={(id) => toggleSavedPost(id)}
              />
            ))
          ) : (
            <EmptyState
              icon="file-text"
              title={ct('Aucune publication', 'لا منشورات')}
              description={ct('Tes publications apparaîtront ici.', 'ستظهر منشوراتك هنا.')}
              action={<Link to="/communaute" className="w-btn w-btn-primary">{ct('Créer une publication', 'أنشئ منشورًا')}</Link>}
            />
          )}
        </div>
      ) : null}

      {tab === 'communities' ? (
        myCommunities.length ? (
          <div className="w-community-grid">
            {myCommunities.map((community) => (
              <Link key={community.slug} to={`/communaute/c/${community.slug}`} className="w-mini-community large">
                <CommunityGlyph icon={community.icon} color={community.color} size={44} radius={12} />
                <span>
                  <b>{community.name}</b>
                  <small>{formatCount(community.members)} {ct('membres', 'عضو')}</small>
                </span>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState icon="users" title={ct('Aucune communauté', 'لا مجتمعات')} action={<Link to="/communaute/decouvrir" className="w-btn w-btn-primary">{ct('Découvrir', 'استكشف')}</Link>} />
        )
      ) : null}

      {tab === 'saved' ? (
        <div className="w-feed">
          <p className="w-muted"><Icon name="lock" size={13} /> {ct('Visible uniquement par toi.', 'مرئي لك فقط.')} <DemoBadge label={ct('Local', 'محلي')} /></p>
          {saved.length ? (
            saved.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                liked={isLiked(post.id)}
                saved={isSaved(post.id)}
                onLike={(id) => toggleLikedPost(id)}
                onSave={(id) => toggleSavedPost(id)}
              />
            ))
          ) : (
            <EmptyState icon="bookmark" title={ct('Aucune sauvegarde', 'لا محفوظات')} description={ct('Sauvegarde des publications pour les retrouver ici.', 'احفظ المنشورات لتجدها هنا.')} />
          )}
        </div>
      ) : null}
    </CommunityLayout>
  )
}

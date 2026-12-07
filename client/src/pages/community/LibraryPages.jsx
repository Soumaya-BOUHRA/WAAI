import { useMemo, useState } from 'react'
import { Link } from '../../router'
import { useAuth, useApi } from '../../auth-hooks'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import {
  communities,
  feedPosts,
  notifications,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import CommunityCard from '../../components/community/CommunityCard'
import { PostCard } from '../../components/community/feed'
import {
  DemoBadge,
  EmptyState,
  Segmented,
  Skeleton,
} from '../../components/community/ui'
import {
  AIAssistantCard,
  SuggestedCommunities,
  TrendingTopics,
} from '../../components/community/widgets'
import Icon from '../../components/Icon'

export function NotificationsPage() {
  const ct = useCT()
  const { readNotifications, markNotificationRead, markAllNotificationsRead } = useCommunity()
  const [filter, setFilter] = useState('all')

  const withRead = notifications.map((item) => ({
    ...item,
    isRead: readNotifications.has(item.id) || !item.unread,
  }))
  const unreadCount = withRead.filter((item) => !item.isRead).length

  const filtered = useMemo(() => {
    if (filter === 'unread') return withRead.filter((item) => !item.isRead)
    if (filter === 'mentions') return withRead.filter((item) => item.type === 'mention')
    if (filter === 'announcements') return withRead.filter((item) => item.type === 'announcement')
    if (filter === 'learning') return withRead.filter((item) => item.type === 'learning')
    return withRead
  }, [filter, withRead])

  const rightRail = (
    <>
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="bell" size={16} /> {ct('Résumé', 'ملخص')}</h3>
        </div>
        <ul className="w-info-list">
          <li><span>{ct('Non lues', 'غير مقروءة')}</span><b>{unreadCount}</b></li>
          <li><span>{ct('Total', 'الإجمالي')}</span><b>{notifications.length}</b></li>
        </ul>
        <DemoBadge label={ct('Notifications de démonstration', 'إشعارات تجريبية')} />
      </section>
      <AIAssistantCard />
    </>
  )

  return (
    <CommunityLayout active="notifications" title={ct('Notifications', 'الإشعارات')} rightRail={rightRail}>
      <div className="w-page-head w-page-head-row">
        <div>
          <span className="w-eyebrow">{ct('CENTRE DE NOTIFICATIONS', 'مركز الإشعارات')}</span>
          <h1>{ct('Notifications', 'الإشعارات')}</h1>
          <p>{ct('Réponses, mentions, annonces et nouveautés d’apprentissage.', 'ردود وإشارات وإعلانات وجديد التعلّم.')}</p>
        </div>
        <button
          type="button"
          className="w-btn w-btn-ghost"
          onClick={() => markAllNotificationsRead(notifications.map((item) => item.id))}
          disabled={unreadCount === 0}
        >
          <Icon name="check" size={15} /> {ct('Tout marquer comme lu', 'تعليم الكل كمقروء')}
        </button>
      </div>

      <Segmented
        options={[
          { id: 'all', label: ct('Tout', 'الكل') },
          { id: 'unread', label: ct('Non lues', 'غير مقروءة'), count: unreadCount },
          { id: 'mentions', label: ct('Mentions', 'إشارات') },
          { id: 'announcements', label: ct('Annonces', 'إعلانات') },
          { id: 'learning', label: ct('Apprentissage', 'التعلّم') },
        ]}
        value={filter}
        onChange={setFilter}
        ariaLabel={ct('Filtrer les notifications', 'تصفية الإشعارات')}
      />

      <div className="w-notification-list">
        {filtered.length ? (
          filtered.map((item) => (
            <div key={item.id} className={`w-notification ${item.isRead ? 'is-read' : 'is-unread'}`.trim()}>
              <span className="w-notification-icon" style={{ color: item.color, background: `${item.color}1f` }}>
                <Icon name={item.icon} size={18} />
              </span>
              <div className="w-notification-body">
                <b>{item.title}</b>
                <p>{item.body}</p>
                <small>{item.time}</small>
              </div>
              <div className="w-notification-actions">
                <Link to={item.to} className="w-btn w-btn-ghost small" onClick={() => markNotificationRead(item.id)}>
                  {ct('Ouvrir', 'افتح')}
                </Link>
                {!item.isRead ? (
                  <button type="button" className="w-icon-btn" onClick={() => markNotificationRead(item.id)} title={ct('Marquer comme lu', 'تعليم كمقروء')}>
                    <Icon name="check" size={16} />
                  </button>
                ) : null}
              </div>
            </div>
          ))
        ) : (
          <EmptyState icon="bell" title={ct('Aucune notification', 'لا إشعارات')} description={ct('Tu es à jour.', 'أنت على اطلاع.')} />
        )}
      </div>
    </CommunityLayout>
  )
}

export function SavedPage() {
  const ct = useCT()
  const { notify } = useUI()
  const { isAuthenticated } = useAuth()
  const { savedPosts, isSaved, toggleSavedPost, isLiked, toggleLikedPost } = useCommunity()
  const favoritesApi = useApi(isAuthenticated ? '/me/favorites' : null, { enabled: isAuthenticated })

  const posts = feedPosts.filter((post) => savedPosts.has(post.id))
  const lessons = favoritesApi.data?.lessons || []

  const rightRail = (
    <>
      <SuggestedCommunities limit={3} />
      <TrendingTopics />
      <AIAssistantCard />
    </>
  )

  return (
    <CommunityLayout active="saved" title={ct('Sauvegardes', 'المحفوظات')} rightRail={rightRail}>
      <div className="w-page-head">
        <span className="w-eyebrow">{ct('TA BIBLIOTHÈQUE', 'مكتبتك')}</span>
        <h1>{ct('Sauvegardes', 'المحفوظات')}</h1>
        <p>{ct('Retrouve les publications et leçons que tu as enregistrées.', 'اعثر على المنشورات والدروس التي حفظتها.')}</p>
      </div>

      <section className="w-saved-section">
        <h2><Icon name="file-text" size={17} /> {ct('Publications sauvegardées', 'منشورات محفوظة')}</h2>
        {posts.length ? (
          <div className="w-feed">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                liked={isLiked(post.id)}
                saved={isSaved(post.id)}
                onLike={(id) => { toggleLikedPost(id); notify(ct('Réaction locale (aperçu).', 'تفاعل محلي (معاينة).')) }}
                onSave={(id) => { toggleSavedPost(id); notify(ct('Retiré des sauvegardes.', 'أُزيل من المحفوظات.')) }}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon="bookmark"
            title={ct('Aucune publication sauvegardée', 'لا منشورات محفوظة')}
            description={ct('Utilise le bouton « Sauvegarder » sur une publication.', 'استخدم زر «حفظ» على منشور.')}
            action={<Link to="/communaute" className="w-btn w-btn-primary">{ct('Explorer le fil', 'استكشف التدفق')}</Link>}
          />
        )}
      </section>

      <section className="w-saved-section">
        <h2><Icon name="book-open" size={17} /> {ct('Leçons favorites', 'دروس مفضلة')}</h2>
        {!isAuthenticated ? (
          <EmptyState
            icon="lock"
            title={ct('Connecte-toi', 'سجّل الدخول')}
            description={ct('Les leçons favorites sont liées à ton compte.', 'الدروس المفضلة مرتبطة بحسابك.')}
            action={<Link to="/connexion" className="w-btn w-btn-primary">{ct('Se connecter', 'تسجيل الدخول')}</Link>}
          />
        ) : favoritesApi.loading ? (
          <Skeleton lines={3} />
        ) : lessons.length ? (
          <div className="w-course-grid">
            {lessons.map((lesson) => (
              <Link key={lesson.slug} to={`/communaute/apprentissage/${lesson.slug}`} className="w-resource-card">
                <span className="w-resource-card-icon"><Icon name="book-open" size={18} /></span>
                <div>
                  <b>{lesson.title?.fr || lesson.title?.ar}</b>
                  <small>{lesson.summary?.fr || lesson.summary?.ar}</small>
                </div>
                <Icon name="arrow-right" size={15} />
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="book-open"
            title={ct('Aucune leçon favorite', 'لا دروس مفضلة')}
            description={ct('Sauvegarde des leçons depuis l’apprentissage.', 'احفظ الدروس من قسم التعلّم.')}
            action={<Link to="/communaute/apprentissage" className="w-btn w-btn-primary">{ct('Voir les leçons', 'عرض الدروس')}</Link>}
          />
        )}
      </section>
    </CommunityLayout>
  )
}

export function MyCommunitiesPage() {
  const ct = useCT()
  const { notify } = useUI()
  const { joined, toggleJoin, isJoined } = useCommunity()

  const myCommunities = communities.filter((community) => joined.has(community.slug))

  const join = (slug) => {
    const next = toggleJoin(slug)
    notify(
      next
        ? ct('Communauté rejointe (aperçu local).', 'تم الانضمام للمجتمع (معاينة محلية).')
        : ct('Tu as quitté la communauté (aperçu local).', 'لقد غادرت المجتمع (معاينة محلية).'),
    )
  }

  const rightRail = (
    <>
      <SuggestedCommunities exclude={[...joined]} limit={4} />
      <TrendingTopics />
      <AIAssistantCard />
    </>
  )

  return (
    <CommunityLayout active="my" title={ct('Mes communautés', 'مجتمعاتي')} rightRail={rightRail}>
      <div className="w-page-head w-page-head-row">
        <div>
          <span className="w-eyebrow">{ct('TES ESPACES', 'مساحاتك')}</span>
          <h1>{ct('Mes communautés', 'مجتمعاتي')}</h1>
          <p>{ct('Les communautés que tu as rejointes, en un seul endroit.', 'المجتمعات التي انضممت إليها في مكان واحد.')}</p>
        </div>
        <Link to="/communaute/decouvrir" className="w-btn w-btn-primary">
          <Icon name="compass" size={15} /> {ct('Découvrir', 'استكشف')}
        </Link>
      </div>

      {myCommunities.length ? (
        <div className="w-community-grid">
          {myCommunities.map((community) => (
            <CommunityCard key={community.slug} community={community} joined={isJoined(community.slug)} onJoin={join} />
          ))}
        </div>
      ) : (
        <>
          <EmptyState
            icon="users"
            title={ct('Tu n’as rejoint aucune communauté', 'لم تنضم إلى أي مجتمع')}
            description={ct('Explore les communautés WAAI et rejoins celles qui t’intéressent.', 'استكشف مجتمعات وعي وانضم إلى ما يهمك.')}
            action={<Link to="/communaute/decouvrir" className="w-btn w-btn-primary">{ct('Découvrir les communautés', 'استكشف المجتمعات')}</Link>}
          />
          <section className="w-saved-section">
            <h2><Icon name="compass" size={17} /> {ct('Suggestions pour toi', 'اقتراحات لك')}</h2>
            <div className="w-community-grid">
              {communities.slice(0, 3).map((community) => (
                <CommunityCard key={community.slug} community={community} joined={isJoined(community.slug)} onJoin={join} />
              ))}
            </div>
          </section>
        </>
      )}
    </CommunityLayout>
  )
}

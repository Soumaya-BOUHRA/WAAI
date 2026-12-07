import { useMemo, useState } from 'react'
import { Link } from '../../router'
import { useAuth } from '../../auth-hooks'
import { Counter, Reveal } from '../../ui'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import { feedPosts, postFilters, communities } from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { PostCard, PostComposer } from '../../components/community/feed'
import {
  AIAssistantCard,
  SuggestedCommunities,
  TrendingTopics,
} from '../../components/community/widgets'
import { Segmented } from '../../components/community/ui'
import Icon from '../../components/Icon'

export default function HomePage() {
  const ct = useCT()
  const { user, isAuthenticated } = useAuth()
  const { notify } = useUI()
  const {
    isLiked,
    toggleLikedPost,
    isSaved,
    toggleSavedPost,
    joined,
  } = useCommunity()
  const [posts, setPosts] = useState(feedPosts)
  const [filter, setFilter] = useState('latest')

  const visible = useMemo(() => {
    let list = [...posts]
    if (filter === 'following') {
      list = list.filter((post) => joined.has(post.community))
    } else if (filter === 'questions') {
      list = list.filter((post) => post.type === 'question')
    } else if (filter === 'learning') {
      list = list.filter((post) => post.type === 'knowledge' || post.type === 'learning')
    } else if (filter === 'civic') {
      list = list.filter((post) => post.type === 'discussion' || post.type === 'poll')
    }

    if (filter === 'popular') {
      list.sort((a, b) => b.likes - a.likes)
    } else {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
    return list
  }, [posts, filter, joined])

  const like = (id) => {
    const on = toggleLikedPost(id)
    if (!isAuthenticated) notify(ct('Aperçu local — connecte-toi pour voter.', 'معاينة محلية — سجّل الدخول للتصويت.'))
    else if (on) notify(ct('Réaction enregistrée localement (aperçu).', 'تم تسجيل التفاعل محليًا (معاينة).'))
  }

  const save = (id) => {
    const on = toggleSavedPost(id)
    notify(
      on
        ? ct('Publication sauvegardée localement.', 'تم حفظ المنشور محليًا.')
        : ct('Publication retirée des sauvegardes.', 'تمت إزالة المنشور من المحفوظات.'),
    )
  }

  const publish = (post) => setPosts((current) => [post, ...current])

  const name = user?.displayName || user?.firstName || user?.name
  const greeting = name
    ? ct(`Ahlan ${name} 👋`, `أهلاً ${name} 👋`)
    : ct('Bienvenue sur WAAI 👋', 'مرحبًا بك في وعي 👋')

  const rightRail = (
    <>
      <Reveal as="section" className="w-widget w-profile-widget">
        <div className="w-profile-widget-head">
          <span className="w-profile-orb">
            <Icon name="sparkles" size={18} />
          </span>
          <div>
            <b>{greeting}</b>
            <small>{ct('Ta communauté civique marocaine', 'مجتمعك المدني المغربي')}</small>
          </div>
        </div>
        <div className="w-profile-stats">
          <span>
            <b><Counter to={communities.length} /></b>
            {ct('communautés', 'مجتمعات')}
          </span>
          <span>
            <b><Counter to={joined.size} /></b>
            {ct('rejointes', 'منضم إليها')}
          </span>
          <span>
            <b><Counter to={128} /></b>
            {ct('membres actifs', 'أعضاء نشطون')}
          </span>
        </div>
        {isAuthenticated ? (
          <Link to="/communaute/profil" className="w-btn w-btn-ghost full">
            <Icon name="user" size={15} /> {ct('Mon profil', 'ملفي')}
          </Link>
        ) : (
          <Link to="/connexion" className="w-btn w-btn-primary full">
            {ct('Rejoindre WAAI', 'انضم إلى وعي')}
          </Link>
        )}
      </Reveal>

      <SuggestedCommunities limit={3} delay={80} />
      <AIAssistantCard delay={160} />
      <TrendingTopics delay={240} />
      <Reveal as="section" className="w-widget w-legal-widget" delay={320}>
        <p>
          <Icon name="info" size={13} /> {ct(
            'Les communautés et publications sont en aperçu. Les leçons, institutions et l’assistant sont connectés au backend WAAI.',
            'المجتمعات والمنشورات معاينة. الدروس والمؤسسات والمساعد متصلة بخادم وعي.',
          )}
        </p>
      </Reveal>
    </>
  )

  return (
    <CommunityLayout
      active="home"
      title={ct('Fil d’actualité', 'آخر الأخبار')}
      rightRail={rightRail}
    >
      <Reveal className="w-feed-head">
        <div>
          <span className="w-eyebrow">{ct('WAAI COMMUNAUTÉ', 'مجتمع وعي')}</span>
          <h1>{greeting}</h1>
          <p>
            {ct(
              'Discute, apprends et partage des connaissances civiques avec la communauté.',
              'ناقش وتعلّم وشارك المعرفة المدنية مع المجتمع.',
            )}
          </p>
        </div>
        <Link to="/communaute/decouvrir" className="w-btn w-btn-ghost">
          <Icon name="compass" size={15} /> {ct('Découvrir', 'استكشف')}
        </Link>
      </Reveal>

      <Reveal delay={80}>
        <PostComposer onPublish={publish} />
      </Reveal>

      <Reveal className="w-feed-toolbar" delay={140}>
        <Segmented
          options={postFilters.map((item) => ({
            id: item.id,
            label: ct(item.label, item.labelAr),
          }))}
          value={filter}
          onChange={setFilter}
          ariaLabel={ct('Filtrer le fil', 'تصفية التدفق')}
        />
        <span className="w-feed-count">
          {visible.length} {ct('publications', 'منشورات')}
        </span>
      </Reveal>

      <div className="w-feed">
        {visible.length ? (
          visible.map((post, index) => (
            <PostCard
              key={post.id}
              post={post}
              liked={isLiked(post.id)}
              saved={isSaved(post.id)}
              onLike={like}
              onSave={save}
              delay={Math.min(index, 5) * 120}
            />
          ))
        ) : (
          <div className="w-empty">
            <span className="w-empty-icon">
              <Icon name="message-square" size={26} />
            </span>
            <h3>{ct('Aucune publication ici', 'لا منشورات هنا')}</h3>
            <p>
              {ct(
                'Rejoins des communautés ou change de filtre pour voir plus de contenu.',
                'انضم إلى مجتمعات أو غيّر التصفية لرؤية المزيد.',
              )}
            </p>
            <Link to="/communaute/decouvrir" className="w-btn w-btn-primary">
              {ct('Découvrir des communautés', 'استكشف المجتمعات')}
            </Link>
          </div>
        )}
      </div>
    </CommunityLayout>
  )
}

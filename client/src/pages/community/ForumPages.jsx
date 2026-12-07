import { useMemo, useState } from 'react'
import { Link } from '../../router'
import { useLocation, useNavigate } from '../../router-hooks'
import { useAuth } from '../../auth-hooks'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import {
  discussions,
  formatRelative,
  forumFilters,
  getCommunity,
  communities,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { ForumSidebar } from '../../components/community/CommunitySidebar'
import {
  Avatar,
  Badge,
  DemoBadge,
  EmptyState,
  Segmented,
} from '../../components/community/ui'
import { AIAssistantCard, TrendingTopics } from '../../components/community/widgets'
import Icon from '../../components/Icon'

function DiscussionCard({ item }) {
  const ct = useCT()
  const community = getCommunity(item.community)
  return (
    <Link to={`/communaute/forum/${item.id}`} className="w-discussion-card">
      <div className="w-discussion-card-main">
        <div className="w-discussion-card-top">
          <Badge tone={item.status === 'answered' ? 'success' : 'warning'} icon={item.status === 'answered' ? 'check' : 'clock'}>
            {item.status === 'answered' ? ct('Résolu', 'تم الحل') : ct('Sans réponse', 'بدون رد')}
          </Badge>
          <span className="w-discussion-cat">{item.category}</span>
          {community ? (
            <span className="w-discussion-community">
              <i className="w-dot" style={{ background: community.color }} /> {community.name}
            </span>
          ) : null}
        </div>
        <h3>{item.title}</h3>
        <p>{item.body}</p>
        <div className="w-discussion-card-bottom">
          <span className="w-discussion-author">
            <Avatar name={item.author.name} color={item.author.color} size={22} /> {item.author.name}
          </span>
          <div className="w-tags">
            {item.tags.map((tag) => <span key={tag} className="w-tag">#{tag}</span>)}
          </div>
        </div>
      </div>
      <div className="w-discussion-card-meta">
        <span><Icon name="message-square" size={14} /> {item.responses}</span>
        <span><Icon name="heart" size={14} /> {item.reactions}</span>
        <small>{formatRelative(item.createdAt)}</small>
      </div>
    </Link>
  )
}

export function ForumPage() {
  const ct = useCT()
  const { search } = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const activeFilter = new URLSearchParams(search).get('filter') || 'all'

  const filtered = useMemo(() => {
    let list = [...discussions]
    if (activeFilter === 'unanswered') list = list.filter((item) => item.status === 'unanswered')
    else if (activeFilter === 'answered') list = list.filter((item) => item.status === 'answered')
    else if (activeFilter === 'popular') list.sort((a, b) => b.reactions - a.reactions)
    else if (activeFilter === 'discussed') list.sort((a, b) => b.responses - a.responses)
    else if (activeFilter === 'civic') list = list.filter((item) => ['Droits', 'Institutions'].includes(item.category))
    else if (activeFilter === 'learning') list = list.filter((item) => ['Orientation', 'Santé', 'Environnement'].includes(item.category))

    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.body.toLowerCase().includes(q) ||
          item.tags.some((tag) => tag.toLowerCase().includes(q)),
      )
    }
    if (activeFilter === 'all') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return list
  }, [activeFilter, query])

  const rightRail = (
    <>
      <AIAssistantCard />
      <TrendingTopics />
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="info" size={16} /> {ct('Bonnes pratiques', 'ممارسات جيدة')}</h3>
        </div>
        <ol className="w-rule-list">
          <li>{ct('Un titre clair et une question précise.', 'عنوان واضح وسؤال محدد.')}</li>
          <li>{ct('Ajoute le contexte et les sources.', 'أضف السياق والمصادر.')}</li>
          <li>{ct('Marque la meilleure réponse comme acceptée.', 'علّم أفضل إجابة كمقبولة.')}</li>
        </ol>
      </section>
    </>
  )

  return (
    <CommunityLayout
      active="forum"
      title={ct('Forum', 'المنتدى')}
      secondary={<ForumSidebar active={activeFilter} />}
      secondaryLabel={ct('Catégories', 'الفئات')}
      rightRail={rightRail}
    >
      <div className="w-page-head w-page-head-row">
        <div>
          <span className="w-eyebrow">{ct('QUESTIONS & RÉPONSES', 'أسئلة وأجوبة')}</span>
          <h1>{ct('Forum civique', 'المنتدى المدني')}</h1>
          <p>{ct('Pose tes questions, partage ton expérience et aide les autres.', 'اطرح أسئلتك وشارك تجربتك وساعد الآخرين.')}</p>
        </div>
        <Link to="/communaute/forum/nouveau" className="w-btn w-btn-primary">
          <Icon name="plus" size={15} /> {ct('Nouvelle question', 'سؤال جديد')}
        </Link>
      </div>

      <div className="w-forum-toolbar">
        <Segmented
          options={forumFilters.map((item) => ({ id: item.id, label: item.label }))}
          value={activeFilter}
          onChange={(id) => navigate(`/communaute/forum?filter=${id}`)}
          ariaLabel={ct('Filtrer les discussions', 'تصفية النقاشات')}
        />
        <div className="w-search-box small">
          <Icon name="search" size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={ct('Rechercher une discussion…', 'ابحث عن نقاش…')}
            aria-label={ct('Rechercher une discussion', 'ابحث عن نقاش')}
          />
        </div>
      </div>

      <div className="w-discussion-list">
        {filtered.length ? (
          filtered.map((item) => <DiscussionCard key={item.id} item={item} />)
        ) : (
          <EmptyState
            icon="message-square"
            title={ct('Aucune discussion', 'لا نقاشات')}
            description={ct('Essaie un autre filtre ou lance une nouvelle question.', 'جرّب تصفية أخرى أو اطرح سؤالاً جديدًا.')}
            action={<Link to="/communaute/forum/nouveau" className="w-btn w-btn-primary">{ct('Poser une question', 'اطرح سؤالاً')}</Link>}
          />
        )}
      </div>
    </CommunityLayout>
  )
}

export function DiscussionPage({ id }) {
  const ct = useCT()
  const { notify } = useUI()
  const { isAuthenticated, user } = useAuth()
  const { isLiked, toggleLikedPost } = useCommunity()
  const navigate = useNavigate()
  const [reply, setReply] = useState('')
  const [localReplies, setLocalReplies] = useState([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tags, setTags] = useState('')
  const [selectedCommunity, setSelectedCommunity] = useState('civic-life')

  if (id === 'nouveau') {
    const submit = () => {
      if (!isAuthenticated) {
        notify(ct('Connecte-toi pour poser une question.', 'سجّل الدخول لطرح سؤال.'))
        navigate('/connexion')
        return
      }
      if (!title.trim() || !body.trim()) {
        notify(ct('Ajoute un titre et une question.', 'أضف عنوانًا وسؤالاً.'))
        return
      }
      notify(ct('Question créée localement (aperçu). API du forum à connecter.', 'أُنشئ السؤال محليًا (معاينة). واجهة المنتدى غير متصلة.'))
      navigate('/communaute/forum')
    }
    return (
      <CommunityLayout active="forum" title={ct('Forum', 'المنتدى')} subtitle={ct('Nouvelle question', 'سؤال جديد')}>
        <div className="w-form-page">
          <div className="w-page-head">
            <span className="w-eyebrow">{ct('NOUVELLE DISCUSSION', 'نقاش جديد')}</span>
            <h1>{ct('Pose ta question à la communauté', 'اطرح سؤالك على المجتمع')}</h1>
            <p>{ct('Sois précis, ajoute du contexte et cite tes sources si possible.', 'كن دقيقًا، أضف السياق واذكر مصادرك إن أمكن.')}</p>
          </div>
          <div className="w-card w-form-card">
            <label className="w-field">
              <span>{ct('Communauté', 'المجتمع')}</span>
              <select value={selectedCommunity} onChange={(event) => setSelectedCommunity(event.target.value)}>
                {communities.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
            </label>
            <label className="w-field">
              <span>{ct('Titre de la question', 'عنوان السؤال')}</span>
              <input className="w-input" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={140} placeholder={ct('Ex : Comment demander un document administratif ?', 'مثال: كيف أطلب وثيقة إدارية؟')} />
            </label>
            <label className="w-field">
              <span>{ct('Ta question', 'سؤالك')}</span>
              <textarea className="w-input w-textarea" rows={6} value={body} onChange={(event) => setBody(event.target.value)} maxLength={3000} placeholder={ct('Explique ta situation et ce que tu as déjà essayé…', 'اشرح وضعك وما جربته…')} />
            </label>
            <label className="w-field">
              <span>{ct('Tags', 'الوسوم')}</span>
              <input className="w-input" value={tags} onChange={(event) => setTags(event.target.value)} placeholder={ct('Séparés par des virgules', 'مفصولة بفواصل')} />
            </label>
            <div className="w-form-actions">
              <button type="button" className="w-btn w-btn-ghost" onClick={() => navigate('/communaute/forum')}>{ct('Annuler', 'إلغاء')}</button>
              <button type="button" className="w-btn w-btn-primary" onClick={submit}><Icon name="send" size={15} /> {ct('Publier la question', 'نشر السؤال')}</button>
            </div>
          </div>
        </div>
      </CommunityLayout>
    )
  }

  const discussion = discussions.find((item) => item.id === id)
  if (!discussion) {
    return (
      <CommunityLayout active="forum" title={ct('Forum', 'المنتدى')}>
        <EmptyState
          icon="search"
          title={ct('Discussion introuvable', 'النقاش غير موجود')}
          action={<Link to="/communaute/forum" className="w-btn w-btn-primary">{ct('Retour au forum', 'عودة للمنتدى')}</Link>}
        />
      </CommunityLayout>
    )
  }

  const community = getCommunity(discussion.community)
  const liked = isLiked(discussion.id)
  const allReplies = [...discussion.replies, ...localReplies]
  const related = discussions.filter((item) => item.id !== discussion.id && item.community === discussion.community).slice(0, 3)

  const sendReply = () => {
    if (!isAuthenticated) {
      notify(ct('Connecte-toi pour répondre.', 'سجّل الدخول للرد.'))
      return
    }
    const clean = reply.trim()
    if (!clean) return
    setLocalReplies((current) => [
      ...current,
      {
        author: { name: user?.displayName || user?.firstName || 'Moi', color: '#6C63FF' },
        body: clean,
        accepted: false,
        createdAt: new Date().toISOString(),
        local: true,
      },
    ])
    setReply('')
    notify(ct('Réponse ajoutée localement (aperçu).', 'أُضيف الرد محليًا (معاينة).'))
  }

  const rightRail = (
    <>
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="info" size={16} /> {ct('À propos de cette question', 'حول هذا السؤال')}</h3>
        </div>
        <ul className="w-info-list">
          <li><span>{ct('Catégorie', 'الفئة')}</span><b>{discussion.category}</b></li>
          <li><span>{ct('Statut', 'الحالة')}</span><b>{discussion.status === 'answered' ? ct('Résolu', 'تم الحل') : ct('Sans réponse', 'بدون رد')}</b></li>
          <li><span>{ct('Réponses', 'الردود')}</span><b>{allReplies.length}</b></li>
          <li><span>{ct('Publié', 'نُشر')}</span><b>{formatRelative(discussion.createdAt)}</b></li>
        </ul>
      </section>
      {community ? (
        <section className="w-widget">
          <div className="w-widget-head">
            <h3><Icon name="compass" size={16} /> {ct('Communauté', 'المجتمع')}</h3>
          </div>
          <Link to={`/communaute/c/${community.slug}`} className="w-suggest-main">
            <span className="w-community-dot" style={{ background: community.color }} />
            <span>
              <b>{community.name}</b>
              <small>{community.description.slice(0, 60)}…</small>
            </span>
          </Link>
        </section>
      ) : null}
      <AIAssistantCard />
      <TrendingTopics />
    </>
  )

  return (
    <CommunityLayout
      active="forum"
      title={ct('Forum', 'المنتدى')}
      subtitle={discussion.category}
      secondary={<ForumSidebar active="all" />}
      secondaryLabel={ct('Catégories', 'الفئات')}
      rightRail={rightRail}
    >
      <div className="w-thread-page">
        <Link to="/communaute/forum" className="w-back-link">
          <Icon name="chevron-left" size={15} /> {ct('Retour au forum', 'عودة للمنتدى')}
        </Link>

        <article className="w-question">
          <div className="w-question-head">
            <Badge tone={discussion.status === 'answered' ? 'success' : 'warning'}>
              {discussion.status === 'answered' ? ct('Résolu', 'تم الحل') : ct('Sans réponse', 'بدون رد')}
            </Badge>
            <DemoBadge label={ct('Démo', 'تجريبي')} />
          </div>
          <h1>{discussion.title}</h1>
          <div className="w-question-meta">
            <Avatar name={discussion.author.name} color={discussion.author.color} size={32} />
            <div>
              <b>{discussion.author.name}</b>
              <small>{formatRelative(discussion.createdAt)} · {discussion.category}</small>
            </div>
            <div className="w-tags">
              {discussion.tags.map((tag) => <span key={tag} className="w-tag">#{tag}</span>)}
            </div>
          </div>
          <p className="w-question-body">{discussion.body}</p>
          <div className="w-question-actions">
            <button
              type="button"
              className={`w-action ${liked ? 'is-on' : ''}`.trim()}
              onClick={() => {
                toggleLikedPost(discussion.id)
                notify(ct('Réaction locale (aperçu).', 'تفاعل محلي (معاينة).'))
              }}
            >
              <Icon name="heart" size={16} /> {discussion.reactions + (liked ? 1 : 0)}
            </button>
            <span className="w-action"><Icon name="message-square" size={16} /> {allReplies.length}</span>
          </div>
        </article>

        <section className="w-replies">
          <h2>{allReplies.length} {ct('réponses', 'ردود')}</h2>
          {allReplies.map((item, index) => (
            <article key={`${item.author.name}-${index}`} className={`w-reply ${item.accepted ? 'is-accepted' : ''}`.trim()}>
              <Avatar name={item.author.name} color={item.author.color} size={34} />
              <div className="w-reply-body">
                <div className="w-reply-head">
                  <b>{item.author.name}</b>
                  {item.accepted ? <Badge tone="success" icon="check">{ct('Réponse acceptée', 'إجابة مقبولة')}</Badge> : null}
                  {item.local ? <span className="w-message-local">local</span> : null}
                  <small>{formatRelative(item.createdAt)}</small>
                </div>
                <p>{item.body}</p>
              </div>
            </article>
          ))}
          {!allReplies.length ? (
            <p className="w-muted">{ct('Aucune réponse pour le moment. Sois le premier !', 'لا ردود بعد. كن الأول!')}</p>
          ) : null}
        </section>

        <section className="w-reply-composer">
          <h3>{ct('Ta réponse', 'ردك')}</h3>
          <textarea
            className="w-input w-textarea"
            rows={4}
            value={reply}
            onChange={(event) => setReply(event.target.value)}
            placeholder={ct('Partage ton expérience ou une source utile…', 'شارك تجربتك أو مصدرًا مفيدًا…')}
          />
          <div className="w-form-actions">
            <span className="w-muted"><Icon name="info" size={13} /> {ct('Les réponses sont locales jusqu’à la connexion de l’API forum.', 'الردود محلية حتى ربط واجهة المنتدى.')}</span>
            <button type="button" className="w-btn w-btn-primary" onClick={sendReply} disabled={!reply.trim()}>
              <Icon name="send" size={15} /> {ct('Répondre', 'رد')}
            </button>
          </div>
        </section>

        {related.length ? (
          <section className="w-related">
            <h2>{ct('Discussions liées', 'نقاشات ذات صلة')}</h2>
            <div className="w-discussion-list">
              {related.map((item) => <DiscussionCard key={item.id} item={item} />)}
            </div>
          </section>
        ) : null}
      </div>
    </CommunityLayout>
  )
}

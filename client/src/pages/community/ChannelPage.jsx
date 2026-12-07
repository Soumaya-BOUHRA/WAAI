import { useEffect, useRef, useState } from 'react'
import { Link } from '../../router'
import { useAuth } from '../../auth-hooks'
import { useUI } from '../../ui-hooks'
import { fetchInstitutions, fetchLessons } from '../../api'
import { useCommunity } from '../../community/store-hooks'
import {
  findChannel,
  formatCount,
  formatRelative,
  getCommunity,
  discussions,
  feedPosts,
  trendingTopics,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import CommunitySidebar from '../../components/community/CommunitySidebar'
import { PostCard } from '../../components/community/feed'
import { Avatar, Badge, DemoBadge, EmptyState, Menu, Skeleton } from '../../components/community/ui'
import {
  AIAssistantCard,
  CommunityGuide,
  OnlineMembers,
} from '../../components/community/widgets'
import { LessonModal } from '../../components/dashboard/Shared'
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

const SAMPLE_MESSAGES = [
  {
    id: 'm1',
    author: { name: 'Salma B.', role: 'Fondatrice', color: '#6C63FF' },
    text: 'Bienvenue dans ce salon 👋 Présentez-vous en une phrase et dites ce qui vous amène sur WAAI.',
    time: '09:12',
    reactions: [
      { emoji: '👋', count: 24 },
      { emoji: '❤️', count: 9 },
    ],
    replies: [
      { author: 'Mehdi K.', text: 'Salut ! Je m’intéresse aux démarches administratives et à la loi 31-13.' },
      { author: 'Imane T.', text: 'Bonjour, étudiante, je veux mieux comprendre mes droits.' },
    ],
  },
  {
    id: 'm2',
    author: { name: 'Mehdi K.', role: 'Membre', color: '#38BDF8' },
    text: 'Question : pour une demande d’accès à un document administratif, la réponse est bien de 15 jours ?',
    time: '09:31',
    reactions: [{ emoji: '🤔', count: 3 }],
    replies: [
      { author: 'Youssef A.', text: 'Oui, 15 jours en principe, prolongeable dans certains cas. Garde toujours une copie de ta demande.' },
    ],
  },
  {
    id: 'm3',
    author: { name: 'Nadia R.', role: 'Modératrice', color: '#F59E0B' },
    text: 'Petit rappel : citez vos sources quand vous partagez un chiffre ou une info officielle. Ça aide tout le monde à vérifier. 🙏',
    time: '10:04',
    reactions: [
      { emoji: '👍', count: 18 },
      { emoji: '💯', count: 7 },
    ],
    replies: [],
  },
  {
    id: 'm4',
    author: { name: 'Omar L.', role: 'Contributeur', color: '#A855F7' },
    text: 'J’ai partagé un récapitulatif des démarches AMO/RSU dans #administrative-guides, n’hésitez pas à compléter.',
    time: '10:22',
    reactions: [{ emoji: '🔗', count: 5 }],
    replies: [],
  },
]

function ChannelHeader({ community, channel, kind, onToggleMembers, onToggleThread }) {
  const ct = useCT()
  return (
    <header className="w-channel-header">
      <div className="w-channel-header-main">
        <span className="w-channel-header-icon">
          <Icon name={KIND_ICON[kind] || 'hash'} size={20} />
        </span>
        <div>
          <h1>
            <span className="w-channel-hash">
              {kind === 'chat' ? '#' : ''}
            </span>
            {channel.name}
          </h1>
          <p>{channel.description}</p>
        </div>
      </div>
      <div className="w-channel-header-actions">
        <span className="w-channel-members">
          <Icon name="users" size={15} /> {formatCount(community.members)}
        </span>
        <button type="button" className="w-icon-btn" onClick={onToggleMembers} title={ct('Membres', 'الأعضاء')} aria-label={ct('Membres', 'الأعضاء')}>
          <Icon name="user-plus" size={18} />
        </button>
        <button type="button" className="w-icon-btn" onClick={() => onToggleThread?.(null)} title={ct('Fil de discussion', 'خيط النقاش')} aria-label={ct('Fil de discussion', 'خيط النقاش')}>
          <Icon name="message-square" size={18} />
        </button>
        <Menu
          items={[
            { label: ct('Notifications du salon', 'إشعارات القناة'), icon: 'bell' },
            { label: ct('Rechercher dans le salon', 'البحث في القناة'), icon: 'search' },
            { divider: true },
            { label: ct('Copier le lien', 'نسخ الرابط'), icon: 'link' },
          ]}
        />
      </div>
    </header>
  )
}

function ChatChannel({ channel, onToggleThread }) {
  const ct = useCT()
  const { notify } = useUI()
  const { user, isAuthenticated } = useAuth()
  const messages = SAMPLE_MESSAGES
  const [local, setLocal] = useState([])
  const [text, setText] = useState('')
  const [replyTo, setReplyTo] = useState(null)
  const [reactions, setReactions] = useState({})
  const listRef = useRef(null)

  const all = [...messages, ...local]

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight
  }, [all.length])

  const send = () => {
    const clean = text.trim()
    if (!clean) return
    if (!isAuthenticated) {
      notify(ct('Connecte-toi pour envoyer un message.', 'سجّل الدخول لإرسال رسالة.'))
      return
    }
    setLocal((current) => [
      ...current,
      {
        id: `local-${Date.now()}`,
        author: {
          name: user?.displayName || user?.firstName || 'Moi',
          role: 'Membre',
          color: '#6C63FF',
        },
        text: clean,
        time: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        reactions: [],
        replies: [],
        local: true,
        replyTo: replyTo?.author?.name,
      },
    ])
    setText('')
    setReplyTo(null)
    notify(ct('Message ajouté localement (aperçu). API des messages à connecter.', 'أُضيفت الرسالة محليًا (معاينة). واجهة الرسائل غير متصلة.'))
  }

  const react = (messageId, emoji) => {
    setReactions((current) => {
      const key = `${messageId}-${emoji}`
      return { ...current, [key]: !current[key] }
    })
  }

  return (
    <div className="w-chat">
      <div className="w-messages" ref={listRef}>
        <div className="w-channel-intro">
          <span className="w-channel-intro-icon">
            <Icon name={KIND_ICON[channel.kind] || 'hash'} size={26} />
          </span>
          <h2>{ct('Bienvenue dans', 'مرحبًا في')} #{channel.name}</h2>
          <p>{channel.description}</p>
          <DemoBadge label={ct('Salon de démonstration', 'قناة تجريبية')} />
        </div>

        {all.map((message) => {
          const extra = message.reactions || []
          return (
            <article className="w-message" key={message.id}>
              <Avatar name={message.author.name} color={message.author.color} size={40} />
              <div className="w-message-body">
                <div className="w-message-head">
                  <b>{message.author.name}</b>
                  <Badge tone={message.author.role === 'Fondatrice' ? 'accent' : 'default'}>
                    {message.author.role}
                  </Badge>
                  <span className="w-message-time">{message.time}</span>
                  {message.local ? <span className="w-message-local">local</span> : null}
                </div>

                {message.replyTo ? (
                  <p className="w-message-reply-preview">
                    <Icon name="reply" size={12} /> {ct('En réponse à', 'ردًا على')} {message.replyTo}
                  </p>
                ) : null}

                <p className="w-message-text">{message.text}</p>

                <div className="w-message-actions">
                  <button type="button" onClick={() => react(message.id, '👍')} className={reactions[`${message.id}-👍`] ? 'is-on' : ''}>
                    👍 <span>{extra.find((r) => r.emoji === '👍')?.count || 0}</span>
                  </button>
                  <button type="button" onClick={() => react(message.id, '❤️')} className={reactions[`${message.id}-❤️`] ? 'is-on' : ''}>
                    ❤️ <span>{extra.find((r) => r.emoji === '❤️')?.count || 0}</span>
                  </button>
                  <button type="button" onClick={() => setReplyTo(message)}>
                    <Icon name="reply" size={13} /> {ct('Répondre', 'رد')}
                  </button>
                  <button type="button" onClick={() => onToggleThread?.(message)}>
                    <Icon name="message-square" size={13} /> {ct('Fil', 'خيط')}
                    {message.replies?.length ? <span>{message.replies.length}</span> : null}
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="w-composer-chat">
        {replyTo ? (
          <div className="w-reply-preview">
            <Icon name="reply" size={13} />
            <span>
              {ct('Réponse à', 'رد على')} <b>{replyTo.author.name}</b>
            </span>
            <button type="button" onClick={() => setReplyTo(null)} aria-label={ct('Annuler', 'إلغاء')}>
              <Icon name="x" size={14} />
            </button>
          </div>
        ) : null}
        <div className="w-chat-input">
          <button
            type="button"
            className="w-icon-btn"
            onClick={() => setText((value) => `${value}🙂`)}
            aria-label={ct('Emoji', 'إيموجي')}
          >
            <Icon name="smile" size={18} />
          </button>
          <button
            type="button"
            className="w-icon-btn"
            onClick={() => notify(ct('Pièces jointes : API à connecter.', 'المرفقات: واجهة غير متصلة.'))}
            aria-label={ct('Joindre', 'إرفاق')}
          >
            <Icon name="paperclip" size={18} />
          </button>
          <textarea
            rows={1}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault()
                send()
              }
            }}
            placeholder={ct(`Message dans #${channel.name}`, `رسالة في #${channel.name}`)}
            aria-label={ct('Écrire un message', 'اكتب رسالة')}
          />
          <button type="button" className="w-send-btn" onClick={send} disabled={!text.trim()}>
            <Icon name="send" size={17} />
          </button>
        </div>
        <small className="w-chat-hint">
          {ct('Entrée pour envoyer · Maj + Entrée pour une nouvelle ligne', 'Enter للإرسال · Shift+Enter لسطر جديد')}
        </small>
      </div>
    </div>
  )
}

function RulesChannel({ community }) {
  const ct = useCT()
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="shield-check" size={26} /></span>
        <div>
          <h2>{ct('Règles de la communauté', 'قواعد المجتمع')}</h2>
          <p>{ct('Un espace sain repose sur des règles claires et partagées.', 'المساحة السليمة تقوم على قواعد واضحة ومشتركة.')}</p>
        </div>
      </div>
      <ol className="w-rules-full">
        {community.rules.map((rule, index) => (
          <li key={rule}>
            <span className="w-rule-num">{index + 1}</span>
            <p>{rule}</p>
          </li>
        ))}
      </ol>
      <div className="w-note">
        <Icon name="info" size={15} /> {ct(
          'Les modérateurs appliquent ces règles. En cas de désaccord, contacte l’équipe WAAI.',
          'يطبق المشرفون هذه القواعد. في حال الخلاف، تواصل مع فريق وعي.',
        )}
      </div>
    </div>
  )
}

function AnnouncementsChannel({ community }) {
  const ct = useCT()
  const items = feedPosts.filter((post) => post.community === community.slug && post.type === 'announcement')
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="megaphone" size={26} /></span>
        <div>
          <h2>{ct('Annonces', 'الإعلانات')}</h2>
          <p>{ct('Les dernières nouvelles de l’équipe et des modérateurs.', 'آخر أخبار الفريق والمشرفين.')}</p>
        </div>
        <DemoBadge label={ct('Aperçu', 'معاينة')} />
      </div>
      {items.length ? (
        <div className="w-announcement-list">
          {items.map((post) => (
            <article key={post.id} className="w-announcement">
              <Badge tone="accent" icon="megaphone">{ct('Annonce', 'إعلان')}</Badge>
              <h3>{post.title}</h3>
              <p>{post.body}</p>
              <small>{formatRelative(post.createdAt)} · {post.author.name}</small>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState icon="megaphone" title={ct('Aucune annonce', 'لا إعلانات')} description={ct('Les annonces apparaîtront ici.', 'ستظهر الإعلانات هنا.')} />
      )}
    </div>
  )
}

function ForumChannel({ community }) {
  const ct = useCT()
  const items = discussions.filter((item) => item.community === community.slug)
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="message-square" size={26} /></span>
        <div>
          <h2>{ct('Questions de la communauté', 'أسئلة المجتمع')}</h2>
          <p>{ct('Pose une question, la communauté t’aide à trouver la réponse.', 'اطرح سؤالاً، يساعدك المجتمع في إيجاد الجواب.')}</p>
        </div>
        <Link to="/communaute/forum/nouveau" className="w-btn w-btn-primary">
          <Icon name="plus" size={15} /> {ct('Nouvelle question', 'سؤال جديد')}
        </Link>
      </div>
      {items.length ? (
        <div className="w-discussion-list">
          {items.map((item) => (
            <Link key={item.id} to={`/communaute/forum/${item.id}`} className="w-discussion-card">
              <div className="w-discussion-card-main">
                <Badge tone={item.status === 'answered' ? 'success' : 'warning'}>
                  {item.status === 'answered' ? ct('Résolu', 'تم الحل') : ct('Sans réponse', 'بدون رد')}
                </Badge>
                <h3>{item.title}</h3>
                <p>{item.body}</p>
                <div className="w-tags">
                  {item.tags.map((tag) => <span key={tag} className="w-tag">#{tag}</span>)}
                </div>
              </div>
              <div className="w-discussion-card-meta">
                <span><Icon name="message-square" size={14} /> {item.responses}</span>
                <span><Icon name="heart" size={14} /> {item.reactions}</span>
                <small>{formatRelative(item.createdAt)}</small>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState icon="message-square" title={ct('Aucune question', 'لا أسئلة')} description={ct('Sois le premier à poser une question.', 'كن أول من يطرح سؤالاً.')} />
      )}
    </div>
  )
}

function ResourcesChannel({ channel }) {
  const ct = useCT()
  const [state, setState] = useState({ loading: true, institutions: [], lessons: [], error: '' })
  const [lesson, setLesson] = useState(null)

  useEffect(() => {
    let alive = true
    Promise.all([
      fetchInstitutions().catch(() => null),
      fetchLessons({ limit: 6 }).catch(() => null),
    ])
      .then(([institutions, lessons]) => {
        if (!alive) return
        setState({
          loading: false,
          institutions: Array.isArray(institutions?.institutions) ? institutions.institutions.slice(0, 6) : [],
          lessons: Array.isArray(lessons?.lessons)
            ? lessons.lessons.slice(0, 6).map((item) => ({
                ...item,
                id: item._id || item.id,
              }))
            : [],
          error: '',
        })
      })
      .catch(() => {
        if (alive) setState({ loading: false, institutions: [], lessons: [], error: ct('Ressources indisponibles.', 'الموارد غير متاحة.') })
      })
    return () => {
      alive = false
    }
  }, [ct])

  const pick = (field) => field?.fr || field?.ar || ''

  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="book" size={26} /></span>
        <div>
          <h2>{ct('Ressources vérifiées', 'موارد موثوقة')}</h2>
          <p>
            {ct(
              `Ressources connectées au backend WAAI pour le salon #${channel.name}.`,
              `موارد متصلة بخادم وعي لقناة #${channel.name}.`,
            )}
          </p>
        </div>
        <Badge tone="success" icon="shield-check">{ct('Backend', 'الخادم')}</Badge>
      </div>

      {state.loading ? (
        <div className="w-resource-grid">
          <Skeleton lines={3} />
          <Skeleton lines={3} />
        </div>
      ) : (
        <>
          <section className="w-resource-section">
            <h3><Icon name="landmark" size={17} /> {ct('Institutions', 'المؤسسات')}</h3>
            {state.institutions.length ? (
              <div className="w-resource-grid">
                {state.institutions.map((institution) => (
                  <Link key={institution.slug} to={`/institutions/${institution.slug}`} className="w-resource-card">
                    <span className="w-resource-card-icon"><Icon name={institution.icon || 'landmark'} size={18} /></span>
                    <div>
                      <b>{pick(institution.name)}</b>
                      <small>{pick(institution.tagline)}</small>
                    </div>
                    <Icon name="arrow-right" size={15} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="w-muted">{ct('Aucune institution disponible.', 'لا مؤسسات متاحة.')}</p>
            )}
          </section>

          <section className="w-resource-section">
            <h3><Icon name="graduation-cap" size={17} /> {ct('Leçons', 'الدروس')}</h3>
            {state.lessons.length ? (
              <div className="w-resource-grid">
                {state.lessons.map((item) => (
                  <button key={item.slug} type="button" className="w-resource-card as-button" onClick={() => setLesson(item)}>
                    <span className="w-resource-card-icon"><Icon name="book-open" size={18} /></span>
                    <div>
                      <b>{pick(item.title)}</b>
                      <small>{pick(item.summary)}</small>
                    </div>
                    <Icon name="arrow-right" size={15} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="w-muted">{ct('Aucune leçon disponible.', 'لا دروس متاحة.')}</p>
            )}
          </section>
        </>
      )}

      <LessonModal lesson={lesson} onClose={() => setLesson(null)} />
    </div>
  )
}

function LearningChannel() {
  const ct = useCT()
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="graduation-cap" size={26} /></span>
        <div>
          <h2>{ct('Apprentissage civique', 'التعلّم المدني')}</h2>
          <p>{ct('Parcours, leçons et quiz WAAI connectés au backend.', 'مسارات ودروس واختبارات وعي المتصلة بالخادم.')}</p>
        </div>
        <Link to="/communaute/apprentissage" className="w-btn w-btn-primary">
          {ct('Ouvrir l’apprentissage', 'افتح التعلّم')} <Icon name="arrow-right" size={14} />
        </Link>
      </div>
      <div className="w-note">
        <Icon name="info" size={15} /> {ct(
          'Les leçons et quiz réels sont disponibles dans la section Apprentissage.',
          'الدروس والاختبارات الحقيقية متاحة في قسم التعلّم.',
        )}
      </div>
    </div>
  )
}

function QuizzesChannel() {
  const ct = useCT()
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="brain" size={26} /></span>
        <div>
          <h2>{ct('Quiz civiques', 'اختبارات مدنية')}</h2>
          <p>{ct('Teste tes connaissances avec les quiz connectés au backend WAAI.', 'اختبر معرفتك عبر الاختبارات المتصلة بخادم وعي.')}</p>
        </div>
        <Link to="/dashboard/quizzes" className="w-btn w-btn-primary">
          {ct('Mes quiz', 'اختباراتي')} <Icon name="arrow-right" size={14} />
        </Link>
      </div>
      <div className="w-note">
        <Icon name="info" size={15} /> {ct(
          'Les tentatives de quiz sont enregistrées dans ton tableau de bord.',
          'تُحفظ محاولات الاختبار في لوحة التحكم.',
        )}
      </div>
    </div>
  )
}

function PollsChannel({ community }) {
  const ct = useCT()
  const polls = feedPosts.filter((post) => post.community === community.slug && post.poll)
  const { isLiked, toggleLikedPost, isSaved, toggleSavedPost } = useCommunity()
  const { notify } = useUI()
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="trending-up" size={26} /></span>
        <div>
          <h2>{ct('Sondages', 'استطلاعات')}</h2>
          <p>{ct('La voix de la communauté sur les sujets qui comptent.', 'صوت المجتمع حول القضايا المهمة.')}</p>
        </div>
        <DemoBadge label={ct('Aperçu', 'معاينة')} />
      </div>
      {polls.length ? (
        polls.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            liked={isLiked(post.id)}
            saved={isSaved(post.id)}
            onLike={(id) => {
              toggleLikedPost(id)
              notify(ct('Vote local enregistré (aperçu).', 'تم تسجيل التصويت محليًا (معاينة).'))
            }}
            onSave={(id) => {
              toggleSavedPost(id)
              notify(ct('Sondage sauvegardé.', 'تم حفظ الاستطلاع.'))
            }}
          />
        ))
      ) : (
        <EmptyState icon="trending-up" title={ct('Aucun sondage', 'لا استطلاعات')} description={ct('Les sondages de la communauté apparaîtront ici.', 'ستظهر استطلاعات المجتمع هنا.')} />
      )}
    </div>
  )
}

function IdeasChannel({ community }) {
  const ct = useCT()
  const [votes, setVotes] = useState({})
  const ideas = [
    { id: 'idea-1', title: 'Un glossaire civique collaboratif', body: 'Créer un lexique simple des termes administratifs et juridiques, enrichi par la communauté.', author: 'Omar L.', votes: 84 },
    { id: 'idea-2', title: 'Des permanences d’aide aux démarches', body: 'Organiser des sessions mensuelles d’entraide pour les démarches en ligne (RSU, CNIE…).', author: 'Imane T.', votes: 67 },
    { id: 'idea-3', title: 'Un canal pour les jeunes élus locaux', body: 'Un espace dédié au partage d’expériences entre jeunes conseillers communaux.', author: 'Mehdi K.', votes: 41 },
  ]
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="lightbulb" size={26} /></span>
        <div>
          <h2>{ct('Idées de la communauté', 'أفكار المجتمع')}</h2>
          <p>{ct(`Propose et soutiens des idées pour ${community.name}.`, `اقترح وادعم الأفكار لـ ${community.name}.`)}</p>
        </div>
        <DemoBadge label={ct('Aperçu', 'معاينة')} />
      </div>
      <div className="w-ideas">
        {ideas.map((idea) => {
          const voted = Boolean(votes[idea.id])
          return (
            <article key={idea.id} className="w-idea">
              <button type="button" className={`w-idea-vote ${voted ? 'is-on' : ''}`.trim()} onClick={() => setVotes((current) => ({ ...current, [idea.id]: !current[idea.id] }))}>
                <Icon name="arrow-up" size={16} />
                <b>{idea.votes + (voted ? 1 : 0)}</b>
              </button>
              <div>
                <h3>{idea.title}</h3>
                <p>{idea.body}</p>
                <small>{ct('Proposé par', 'اقترحه')} {idea.author}</small>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}

function InitiativesChannel() {
  const ct = useCT()
  const items = [
    { title: 'Ateliers Fact-Check dans les lycées', city: 'Rabat', people: 84, goal: 120, color: '#6C63FF' },
    { title: 'Mon Quartier Propre — Hay Mohammadi', city: 'Casablanca', people: 57, goal: 80, color: '#22C55E' },
    { title: 'Aide aux démarches AMO / RSU pour seniors', city: 'Agadir', people: 33, goal: 50, color: '#F59E0B' },
  ]
  return (
    <div className="w-resource-page">
      <div className="w-resource-hero">
        <span className="w-resource-icon"><Icon name="users" size={26} /></span>
        <div>
          <h2>{ct('Initiatives solidaires', 'المبادرات التضامنية')}</h2>
          <p>{ct('Rejoins une action près de chez toi ou lance la tienne.', 'انضم إلى مبادرة قريبة أو أطلق مبادرتك.')}</p>
        </div>
        <DemoBadge label={ct('Aperçu', 'معاينة')} />
      </div>
      <div className="w-initiatives">
        {items.map((item) => {
          const pct = Math.round((item.people / item.goal) * 100)
          return (
            <article key={item.title} className="w-initiative">
              <span className="w-initiative-city" style={{ color: item.color }}><Icon name="map-pin" size={13} /> {item.city}</span>
              <h3>{item.title}</h3>
              <div className="w-progress-track"><i style={{ width: `${pct}%`, background: item.color }} /></div>
              <small>{item.people} / {item.goal} {ct('participants', 'مشارك')}</small>
            </article>
          )
        })}
      </div>
    </div>
  )
}

export default function ChannelPage({ slug, channelSlug }) {
  const ct = useCT()
  const community = getCommunity(slug)
  const channel = findChannel(community, channelSlug)
  const [showMembers, setShowMembers] = useState(false)
  const [thread, setThread] = useState(null)

  if (!community || !channel) {
    return (
      <CommunityLayout title={ct('Salon introuvable', 'القناة غير موجودة')}>
        <EmptyState
          icon="search"
          title={ct('Ce salon n’existe pas', 'هذه القناة غير موجودة')}
          description={ct('Il a peut-être été déplacé ou renommé.', 'ربما تم نقلها أو تغيير اسمها.')}
          action={<Link to="/communaute/decouvrir" className="w-btn w-btn-primary">{ct('Découvrir les communautés', 'استكشف المجتمعات')}</Link>}
        />
      </CommunityLayout>
    )
  }

  const kind = channel.kind || 'chat'
  const secondary = showMembers ? (
    <OnlineMembers community={community} limit={8} />
  ) : (
    <CommunitySidebar community={community} activeChannel={channel.slug} />
  )

  const rightRail = (
    <>
      {thread ? (
        <section className="w-widget w-thread-panel">
          <div className="w-widget-head">
            <h3><Icon name="message-square" size={16} /> {ct('Fil de discussion', 'خيط النقاش')}</h3>
            <button type="button" className="w-icon-btn" onClick={() => setThread(null)} aria-label={ct('Fermer', 'إغلاق')}>
              <Icon name="x" size={16} />
            </button>
          </div>
          <p className="w-thread-root">« {thread.text} »</p>
          <ul className="w-thread-replies">
            {(thread.replies || []).map((reply) => (
              <li key={reply.author}>
                <Avatar name={reply.author} color="#6C63FF" size={24} />
                <div>
                  <b>{reply.author}</b>
                  <p>{reply.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <DemoBadge label={ct('Aperçu local', 'معاينة محلية')} />
        </section>
      ) : (
        <OnlineMembers community={community} limit={6} />
      )}
      <CommunityGuide community={community} />
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="flame" size={16} /> {ct('Tendances', 'الرائج')}</h3>
        </div>
        <ul className="w-trend-list">
          {trendingTopics.slice(0, 4).map((topic) => (
            <li key={topic.tag}>
              <Link to={`/communaute/recherche?q=${encodeURIComponent(topic.tag)}`}>
                <span>#{topic.tag}</span>
                <small>{formatCount(topic.count)}</small>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <AIAssistantCard />
    </>
  )

  let content = null
  if (kind === 'chat') content = <ChatChannel channel={channel} onToggleThread={setThread} />
  else if (kind === 'rules') content = <RulesChannel community={community} />
  else if (kind === 'announcements') content = <AnnouncementsChannel community={community} />
  else if (kind === 'forum') content = <ForumChannel community={community} />
  else if (kind === 'resources') content = <ResourcesChannel channel={channel} />
  else if (kind === 'learning') content = <LearningChannel />
  else if (kind === 'quizzes') content = <QuizzesChannel />
  else if (kind === 'polls') content = <PollsChannel community={community} />
  else if (kind === 'ideas') content = <IdeasChannel community={community} />
  else if (kind === 'initiatives') content = <InitiativesChannel />
  else content = <ChatChannel channel={channel} onToggleThread={setThread} />

  return (
    <CommunityLayout
      active="my"
      title={community.name}
      subtitle={`#${channel.name}`}
      secondary={secondary}
      secondaryLabel={ct('Salons', 'القنوات')}
      rightRail={rightRail}
    >
      <ChannelHeader
        community={community}
        channel={channel}
        kind={kind}
        onToggleMembers={() => setShowMembers((value) => !value)}
        onToggleThread={setThread}
      />
      {content}
    </CommunityLayout>
  )
}

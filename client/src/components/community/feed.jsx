import { useState } from 'react'
import { Link } from '../../router'
import { useAuth } from '../../auth-hooks'
import { Reveal } from '../../ui'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import {
  communities,
  formatCount,
  formatRelative,
  getCommunity,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import Icon from '../Icon'
import { Avatar, Badge, CommunityGlyph, DemoBadge, Menu } from './ui'

const TYPE_META = {
  announcement: { icon: 'megaphone', tone: 'accent', fr: 'Annonce', ar: 'إعلان' },
  question: { icon: 'message-square', tone: 'warning', fr: 'Question', ar: 'سؤال' },
  knowledge: { icon: 'book', tone: 'success', fr: 'Savoir', ar: 'معرفة' },
  discussion: { icon: 'message', tone: 'info', fr: 'Discussion', ar: 'نقاش' },
  poll: { icon: 'trending-up', tone: 'violet', fr: 'Sondage', ar: 'استطلاع' },
  learning: { icon: 'graduation-cap', tone: 'info', fr: 'Apprentissage', ar: 'تعلم' },
}

function PollBlock({ poll }) {
  const ct = useCT()
  const [voted, setVoted] = useState(null)
  const total = poll.options.reduce((sum, option) => sum + option.votes, 0)
  const max = Math.max(...poll.options.map((option) => option.votes))

  return (
    <div className="w-poll">
      {poll.options.map((option, index) => {
        const pct = total ? Math.round((option.votes / total) * 100) : 0
        const isWinner = option.votes === max
        return (
          <button
            key={option.label}
            type="button"
            className={`w-poll-option ${voted === index ? 'is-voted' : ''} ${isWinner && voted !== null ? 'is-winner' : ''}`.trim()}
            onClick={() => setVoted(index)}
          >
            <span className="w-poll-fill" style={{ width: voted !== null ? `${pct}%` : '0%' }} />
            <span className="w-poll-label">
              <i className="w-poll-radio">{voted === index ? <Icon name="check" size={11} /> : null}</i>
              {option.label}
            </span>
            {voted !== null ? <b>{pct}%</b> : null}
          </button>
        )
      })}
      <small className="w-poll-total">
        {formatCount(total)} {ct('votes', 'صوت')} · {ct('Sondage de démonstration', 'استطلاع تجريبي')}
      </small>
    </div>
  )
}

export function PostCard({ post, onLike, onSave, liked, saved, delay = 0 }) {
  const ct = useCT()
  const { notify } = useUI()
  const { isAuthenticated } = useAuth()
  const community = getCommunity(post.community)
  const meta = TYPE_META[post.type] || TYPE_META.discussion
  const [expanded, setExpanded] = useState(false)

  const share = async () => {
    const url = `${window.location.origin}/communaute#${post.id}`
    try {
      await navigator.clipboard.writeText(url)
      notify(ct('Lien copié dans le presse-papiers.', 'تم نسخ الرابط.'))
    } catch {
      notify(ct('Impossible de copier le lien.', 'تعذر نسخ الرابط.'))
    }
  }

  return (
    <Reveal as="article" className="w-post" id={post.id} delay={delay}>
      <header className="w-post-head">
        <Link to={`/communaute/c/${post.community}`} className="w-post-community">
          <CommunityGlyph icon={community?.icon} color={community?.color} size={38} radius={11} />
        </Link>
        <div className="w-post-author">
          <div className="w-post-author-line">
            <Link to={`/communaute/c/${post.community}`} className="w-post-community-name">
              {community?.name}
            </Link>
            <span className="w-post-sep">·</span>
            <span className="w-post-time">{formatRelative(post.createdAt)}</span>
            {post.pinned ? (
              <span className="w-pinned">
                <Icon name="pin" size={11} /> {ct('Épinglé', 'مثبت')}
              </span>
            ) : null}
          </div>
          <div className="w-post-author-sub">
            <Avatar name={post.author.name} color={post.author.color} size={22} />
            <span>{post.author.name}</span>
            <Badge tone={post.author.role === 'Fondatrice' ? 'accent' : 'default'}>
              {post.author.role}
            </Badge>
          </div>
        </div>
        <div className="w-post-head-right">
          <Badge tone={meta.tone} icon={meta.icon}>
            {ct(meta.fr, meta.ar)}
          </Badge>
          <Menu
            items={[
              { label: ct('Sauvegarder', 'حفظ'), icon: 'bookmark', onClick: () => onSave(post.id) },
              { label: ct('Copier le lien', 'نسخ الرابط'), icon: 'link', onClick: share },
              { divider: true },
              { label: ct('Signaler', 'إبلاغ'), icon: 'alert', danger: true, onClick: () => notify(ct('Signalement envoyé (aperçu local).', 'تم الإبلاغ (معاينة محلية).')) },
            ]}
          />
        </div>
      </header>

      <div className="w-post-body">
        <h3>
          <Link to={`/communaute/c/${post.community}`}>{post.title}</Link>
        </h3>
        <p className={expanded ? '' : 'is-clamped'}>{post.body}</p>
        {post.body.length > 180 ? (
          <button type="button" className="w-read-more" onClick={() => setExpanded((value) => !value)}>
            {expanded ? ct('Réduire', 'طي') : ct('Lire la suite', 'اقرأ المزيد')}
          </button>
        ) : null}

        {post.poll ? <PollBlock poll={post.poll} /> : null}

        <div className="w-tags">
          {post.tags.map((tag) => (
            <Link key={tag} to={`/communaute/recherche?q=${encodeURIComponent(tag)}`} className="w-tag">
              #{tag}
            </Link>
          ))}
        </div>
      </div>

      <footer className="w-post-actions">
        <button
          type="button"
          className={`w-action ${liked ? 'is-on' : ''}`.trim()}
          onClick={() => onLike(post.id)}
          aria-pressed={liked}
          title={ct('Réagir', 'تفاعل')}
        >
          <Icon name="heart" size={17} /> {formatCount(post.likes + (liked ? 1 : 0))}
        </button>
        <button
          type="button"
          className="w-action"
          onClick={() => notify(ct('Commentaires : API à connecter.', 'التعليقات: واجهة برمجية غير متصلة.'))}
          title={ct('Commenter', 'تعليق')}
        >
          <Icon name="message-square" size={17} /> {formatCount(post.comments)}
        </button>
        <button type="button" className="w-action" onClick={share} title={ct('Partager', 'مشاركة')}>
          <Icon name="external" size={17} /> {ct('Partager', 'مشاركة')}
        </button>
        <button
          type="button"
          className={`w-action ${saved ? 'is-on' : ''}`.trim()}
          onClick={() => onSave(post.id)}
          aria-pressed={saved}
          title={ct('Sauvegarder', 'حفظ')}
        >
          <Icon name={saved ? 'bookmark-check' : 'bookmark'} size={17} /> {saved ? ct('Sauvegardé', 'محفوظ') : ct('Sauvegarder', 'حفظ')}
        </button>
        {!isAuthenticated ? (
          <Link to="/connexion" className="w-post-login-hint">
            {ct('Connecte-toi pour participer', 'سجّل الدخول للمشاركة')}
          </Link>
        ) : null}
      </footer>
    </Reveal>
  )
}

export function PostComposer({ onPublish }) {
  const ct = useCT()
  const { notify } = useUI()
  const { isAuthenticated, user } = useAuth()
  const { joined } = useCommunity()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [community, setCommunity] = useState('civic-life')
  const [type, setType] = useState('discussion')
  const [tags, setTags] = useState('')

  const myCommunities = communities.filter((item) => joined.has(item.slug))
  const options = myCommunities.length ? myCommunities : communities.slice(0, 3)

  const publish = () => {
    if (!title.trim() || !body.trim()) {
      notify(ct('Ajoute un titre et un contenu.', 'أضف عنوانًا ومحتوى.'))
      return
    }
    onPublish?.({
      id: `local-${Date.now()}`,
      community,
      author: {
        name: user?.displayName || user?.firstName || 'Moi',
        role: 'Membre',
        color: '#6C63FF',
      },
      type,
      title: title.trim(),
      body: body.trim(),
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean)
        .slice(0, 5),
      likes: 0,
      comments: 0,
      createdAt: new Date().toISOString(),
      isDemo: true,
      local: true,
    })
    setTitle('')
    setBody('')
    setTags('')
    setOpen(false)
    notify(ct('Publié localement (aperçu). API des publications à connecter.', 'نُشر محليًا (معاينة). واجهة المنشورات غير متصلة.'))
  }

  if (!isAuthenticated) {
    return (
      <div className="w-composer w-composer-guest">
        <Avatar name="WAAI" color="#6C63FF" size={38} />
        <div>
          <b>{ct('Rejoins la conversation', 'انضم إلى النقاش')}</b>
          <p>{ct('Connecte-toi pour publier, réagir et suivre tes communautés.', 'سجّل الدخول للنشر والتفاعل ومتابعة مجتمعاتك.')}</p>
        </div>
        <Link to="/connexion" className="w-btn w-btn-primary">
          {ct('Se connecter', 'تسجيل الدخول')}
        </Link>
      </div>
    )
  }

  return (
    <div className={`w-composer ${open ? 'is-open' : ''}`.trim()}>
      <div className="w-composer-top">
        <Avatar name={user?.displayName || user?.firstName || 'Moi'} src={user?.avatarUrl} color="#6C63FF" size={38} />
        {!open ? (
          <button type="button" className="w-composer-fake" onClick={() => setOpen(true)}>
            {ct('Partage une idée, une question ou une ressource…', 'شارك فكرة أو سؤالاً أو مصدرًا…')}
          </button>
        ) : (
          <span className="w-composer-title">{ct('Nouvelle publication', 'منشور جديد')}</span>
        )}
        {!open ? (
          <button type="button" className="w-btn w-btn-primary" onClick={() => setOpen(true)}>
            <Icon name="pen" size={15} /> {ct('Publier', 'نشر')}
          </button>
        ) : null}
      </div>

      {open ? (
        <div className="w-composer-form">
          <div className="w-composer-row">
            <label>
              <span>{ct('Communauté', 'المجتمع')}</span>
              <select value={community} onChange={(event) => setCommunity(event.target.value)}>
                {options.map((item) => (
                  <option key={item.slug} value={item.slug}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span>{ct('Type', 'النوع')}</span>
              <select value={type} onChange={(event) => setType(event.target.value)}>
                {Object.entries(TYPE_META).map(([key, value]) => (
                  <option key={key} value={key}>
                    {ct(value.fr, value.ar)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <input
            className="w-input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={ct('Titre de la publication', 'عنوان المنشور')}
            maxLength={120}
          />
          <textarea
            className="w-input w-textarea"
            rows={4}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder={ct('Écris ton contenu. Cite tes sources quand c’est possible.', 'اكتب المحتوى. أذكر مصادرك إن أمكن.')}
            maxLength={2000}
          />
          <input
            className="w-input"
            value={tags}
            onChange={(event) => setTags(event.target.value)}
            placeholder={ct('Tags séparés par des virgules (ex : Constitution, Démarches)', 'وسوم مفصولة بفواصل')}
          />
          <div className="w-composer-foot">
            <div className="w-composer-tools">
              <span title={ct('Pièces jointes : API à connecter', 'المرفقات: غير متصلة')}>
                <Icon name="paperclip" size={16} /> {ct('Image', 'صورة')}
              </span>
              <span>
                <Icon name="shield-check" size={16} /> {ct('Sources vérifiées', 'مصادر موثوقة')}
              </span>
            </div>
            <div className="w-composer-actions">
              <button type="button" className="w-btn w-btn-ghost" onClick={() => setOpen(false)}>
                {ct('Annuler', 'إلغاء')}
              </button>
              <button type="button" className="w-btn w-btn-primary" onClick={publish}>
                <Icon name="send" size={15} /> {ct('Publier', 'نشر')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-composer-quick">
          <button type="button" onClick={() => setOpen(true)}>
            <Icon name="paperclip" size={16} /> {ct('Image', 'صورة')}
          </button>
          <button type="button" onClick={() => setOpen(true)}>
            <Icon name="trending-up" size={16} /> {ct('Sondage', 'استطلاع')}
          </button>
          <button type="button" onClick={() => setOpen(true)}>
            <Icon name="link" size={16} /> {ct('Ressource', 'مصدر')}
          </button>
          <DemoBadge label={ct('Aperçu', 'معاينة')} />
        </div>
      )}
    </div>
  )
}

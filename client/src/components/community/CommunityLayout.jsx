import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '../../router'
import { useLocation, useNavigate } from '../../router-hooks'
import { useLang } from '../../i18n-hooks'
import { useAuth } from '../../auth-hooks'
import { useCommunity } from '../../community/store-hooks'
import { communities, feedPosts, discussions, notifications, formatCount } from '../../community/data'
import { useCT } from '../../community/i18n'
import Icon from '../Icon'
import { Avatar, CommunityGlyph, IconButton } from './ui'

const NAV = [
  { key: 'home', to: '/communaute', icon: 'house', fr: 'Accueil', ar: 'الرئيسية' },
  { key: 'discover', to: '/communaute/decouvrir', icon: 'compass', fr: 'Découvrir', ar: 'استكشف' },
  { key: 'my', to: '/communaute/mes-communautes', icon: 'users', fr: 'Mes communautés', ar: 'مجتمعاتي' },
  { key: 'forum', to: '/communaute/forum', icon: 'message-square', fr: 'Forum', ar: 'المنتدى' },
  { key: 'learning', to: '/communaute/apprentissage', icon: 'graduation-cap', fr: 'Apprentissage', ar: 'التعلم' },
  { key: 'assistant', to: '/communaute/assistant', icon: 'sparkles', fr: 'Assistant IA', ar: 'المساعد الذكي' },
]

const SECONDARY_NAV = [
  { key: 'notifications', to: '/communaute/notifications', icon: 'bell', fr: 'Notifications', ar: 'الإشعارات' },
  { key: 'saved', to: '/communaute/sauvegardes', icon: 'bookmark', fr: 'Sauvegardes', ar: 'المحفوظات' },
]

function isActivePath(pathname, to) {
  if (to === '/communaute') return pathname === '/communaute' || pathname === '/'
  return pathname === to || pathname.startsWith(`${to}/`)
}

function MainSidebar({ mobileOpen, onClose }) {
  const { pathname } = useLocation()
  const { user, isAuthenticated, logout } = useAuth()
  const { theme, toggleTheme } = useCommunity()
  const { readNotifications } = useCommunity()
  const ct = useCT()
  const unread = notifications.filter(
    (item) => item.unread && !readNotifications.has(item.id),
  ).length

  const displayName = user?.displayName || user?.firstName || user?.name || 'Invité'

  return (
    <aside className={`w-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Navigation communautaire">
      <div className="w-sidebar-brand">
        <Link to="/" className="w-brand" onClick={onClose}>
          <span className="w-brand-mark">
            <Icon name="sparkles" size={20} />
          </span>
          <span className="w-brand-text">
            <strong>
              WA<i>A</i>I
            </strong>
            <small>{ct('Communauté', 'المجتمع')}</small>
          </span>
        </Link>
        <IconButton icon="x" label={ct('Fermer', 'إغلاق')} className="w-mobile-close" onClick={onClose} />
      </div>

      <nav className="w-nav" aria-label="Sections">
        {NAV.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={`w-nav-link ${isActivePath(pathname, item.to) ? 'is-active' : ''}`.trim()}
            onClick={onClose}
            title={ct(item.fr, item.ar)}
          >
            <span className="w-nav-ic">
              <Icon name={item.icon} size={19} />
            </span>
            <span className="w-nav-label">{ct(item.fr, item.ar)}</span>
          </Link>
        ))}

        <div className="w-nav-sep" />

        {SECONDARY_NAV.map((item) => (
          <Link
            key={item.key}
            to={item.to}
            className={`w-nav-link ${isActivePath(pathname, item.to) ? 'is-active' : ''}`.trim()}
            onClick={onClose}
            title={ct(item.fr, item.ar)}
          >
            <span className="w-nav-ic">
              <Icon name={item.icon} size={19} />
              {item.key === 'notifications' && unread > 0 ? (
                <span className="w-nav-badge">{unread}</span>
              ) : null}
            </span>
            <span className="w-nav-label">{ct(item.fr, item.ar)}</span>
          </Link>
        ))}

        <Link
          to="/accueil"
          className="w-nav-link w-nav-site"
          onClick={onClose}
          title={ct('Site vitrine', 'الموقع التعريفي')}
        >
          <span className="w-nav-ic">
            <Icon name="globe" size={19} />
          </span>
          <span className="w-nav-label">{ct('Site vitrine', 'الموقع التعريفي')}</span>
        </Link>
      </nav>

      <div className="w-sidebar-foot">
        <button
          type="button"
          className="w-theme-toggle"
          onClick={toggleTheme}
          aria-label={ct('Changer de thème', 'تغيير المظهر')}
          title={ct('Changer de thème', 'تغيير المظهر')}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={17} />
          <span>{theme === 'dark' ? ct('Mode clair', 'الوضع الفاتح') : ct('Mode sombre', 'الوضع الداكن')}</span>
        </button>

        <div className="w-user-card">
          <Avatar
            name={displayName}
            src={user?.avatarUrl}
            color="#6C63FF"
            size={36}
            online={isAuthenticated}
          />
          <div className="w-user-meta">
            <b>{isAuthenticated ? displayName : ct('Invité', 'زائر')}</b>
            <small>
              {isAuthenticated
                ? user?.role === 'admin'
                  ? ct('Admin', 'مسؤول')
                  : user?.role === 'moderator'
                    ? ct('Modérateur', 'مشرف')
                    : ct('Citoyen', 'مواطن')
                : ct('Connecte-toi', 'سجّل الدخول')}
            </small>
          </div>
          {isAuthenticated ? (
            <IconButton
              icon="log-out"
              label={ct('Déconnexion', 'تسجيل الخروج')}
              onClick={() => logout()}
            />
          ) : (
            <Link to="/connexion" className="w-icon-btn" title={ct('Connexion', 'دخول')}>
              <Icon name="log-out" size={18} />
            </Link>
          )}
        </div>

        <div className="w-user-links">
          <Link to={isAuthenticated ? '/communaute/profil' : '/connexion'} onClick={onClose}>
            <Icon name="user" size={15} /> {ct('Profil', 'الملف الشخصي')}
          </Link>
          <Link to="/communaute/parametres" onClick={onClose}>
            <Icon name="settings" size={15} /> {ct('Paramètres', 'الإعدادات')}
          </Link>
        </div>
      </div>
    </aside>
  )
}

function MobileDock() {
  const { pathname } = useLocation()
  const ct = useCT()
  const items = [
    { to: '/communaute', icon: 'house', fr: 'Accueil', ar: 'الرئيسية' },
    { to: '/communaute/decouvrir', icon: 'compass', fr: 'Découvrir', ar: 'استكشف' },
    { to: '/communaute/forum', icon: 'message-square', fr: 'Forum', ar: 'المنتدى' },
    { to: '/communaute/apprentissage', icon: 'graduation-cap', fr: 'Apprendre', ar: 'تعلّم' },
    { to: '/communaute/assistant', icon: 'sparkles', fr: 'IA', ar: 'الذكاء' },
  ]
  return (
    <nav className="w-dock" aria-label="Navigation mobile">
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className={isActivePath(pathname, item.to) ? 'is-active' : ''}
        >
          <Icon name={item.icon} size={20} />
          <span>{ct(item.fr, item.ar)}</span>
        </Link>
      ))}
    </nav>
  )
}

function GlobalSearch({ open, onClose }) {
  const navigate = useNavigate()
  const ct = useCT()
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40)
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { communities: [], posts: [], discussions: [] }
    const match = (value) => String(value || '').toLowerCase().includes(q)
    return {
      communities: communities.filter((c) => match(c.name) || match(c.description) || c.tags.some(match)).slice(0, 4),
      posts: feedPosts.filter((p) => match(p.title) || match(p.body) || p.tags.some(match)).slice(0, 4),
      discussions: discussions.filter((d) => match(d.title) || match(d.body) || d.tags.some(match)).slice(0, 4),
    }
  }, [query])

  if (!open) return null

  const total = results.communities.length + results.posts.length + results.discussions.length
  const submit = (event) => {
    event.preventDefault()
    if (!query.trim()) return
    onClose()
    navigate(`/communaute/recherche?q=${encodeURIComponent(query.trim())}`)
  }

  return (
    <div className="w-search-overlay" role="dialog" aria-modal="true" aria-label={ct('Recherche globale', 'البحث الشامل')}>
      <button type="button" className="w-search-scrim" aria-label={ct('Fermer', 'إغلاق')} onClick={onClose} />
      <div className="w-search-panel">
        <form className="w-search-field" onSubmit={submit}>
          <Icon name="search" size={20} />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={ct('Rechercher communautés, posts, discussions…', 'ابحث في المجتمعات والمنشورات والنقاشات…')}
            aria-label={ct('Rechercher', 'بحث')}
          />
          <kbd>ESC</kbd>
        </form>

        {!query.trim() ? (
          <div className="w-search-hint">
            <p>
              <Icon name="info" size={14} /> {ct('Commence à taper pour explorer la communauté.', 'ابدأ الكتابة لاستكشاف المجتمع.')}
            </p>
            <div className="w-search-quick">
              {['Constitution', 'AMO', 'Travail', 'Bourses'].map((tag) => (
                <button key={tag} type="button" onClick={() => setQuery(tag)}>
                  {tag}
                </button>
              ))}
            </div>
            <button type="button" className="w-search-all" onClick={submit}>
              <Icon name="search" size={14} /> {ct('Recherche avancée', 'بحث متقدم')}
            </button>
          </div>
        ) : total === 0 ? (
          <p className="w-search-empty">
            <Icon name="search" size={16} /> {ct('Aucun résultat pour', 'لا نتائج لـ')} « {query} »
          </p>
        ) : (
          <div className="w-search-results">
            {results.communities.length ? (
              <section>
                <h4>{ct('Communautés', 'المجتمعات')}</h4>
                {results.communities.map((community) => (
                  <button
                    key={community.slug}
                    type="button"
                    className="w-search-row"
                    onClick={() => {
                      onClose()
                      navigate(`/communaute/c/${community.slug}`)
                    }}
                  >
                    <CommunityGlyph icon={community.icon} color={community.color} size={32} />
                    <span>
                      <b>{community.name}</b>
                      <small>{formatCount(community.members)} {ct('membres', 'عضو')}</small>
                    </span>
                  </button>
                ))}
              </section>
            ) : null}
            {results.posts.length ? (
              <section>
                <h4>{ct('Publications', 'المنشورات')}</h4>
                {results.posts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    className="w-search-row"
                    onClick={() => {
                      onClose()
                      navigate('/communaute')
                    }}
                  >
                    <Icon name="file-text" size={17} />
                    <span>
                      <b>{post.title}</b>
                      <small>{post.tags.join(' · ')}</small>
                    </span>
                  </button>
                ))}
              </section>
            ) : null}
            {results.discussions.length ? (
              <section>
                <h4>{ct('Discussions', 'النقاشات')}</h4>
                {results.discussions.map((discussion) => (
                  <button
                    key={discussion.id}
                    type="button"
                    className="w-search-row"
                    onClick={() => {
                      onClose()
                      navigate(`/communaute/forum/${discussion.id}`)
                    }}
                  >
                    <Icon name="message-square" size={17} />
                    <span>
                      <b>{discussion.title}</b>
                      <small>{discussion.responses} {ct('réponses', 'ردود')}</small>
                    </span>
                  </button>
                ))}
              </section>
            ) : null}
            <button type="button" className="w-search-all" onClick={submit}>
              {ct('Voir tous les résultats', 'عرض كل النتائج')} <Icon name="arrow-right" size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function CommunityLayout({
  active,
  title,
  subtitle,
  secondary,
  secondaryLabel,
  rightRail,
  actions,
  children,
  wide = false,
}) {
  const { dir } = useLang()
  const ct = useCT()
  const { readNotifications } = useCommunity()
  const { user, isAuthenticated } = useAuth()
  const [mobileNav, setMobileNav] = useState(false)
  const [mobileSecondary, setMobileSecondary] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const unread = notifications.filter(
    (item) => item.unread && !readNotifications.has(item.id),
  ).length

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const displayName = user?.displayName || user?.firstName || user?.name || 'WAAI'

  return (
    <div className="waai-app" dir={dir} data-active={active}>
          <MainSidebar mobileOpen={mobileNav} onClose={() => setMobileNav(false)} />

      {secondary ? (
        <aside className={`w-secondary ${mobileSecondary ? 'is-open' : ''}`} aria-label={secondaryLabel || 'Salons'}>
          {secondary}
        </aside>
      ) : null}

      {(mobileNav || mobileSecondary) && (
        <button
          type="button"
          className="w-scrim"
          aria-label={ct('Fermer', 'إغلاق')}
          onClick={() => {
            setMobileNav(false)
            setMobileSecondary(false)
          }}
        />
      )}

      <div className={`w-main ${secondary ? 'has-secondary' : ''} ${rightRail ? 'has-right' : ''} ${wide ? 'is-wide' : ''}`.trim()}>
        <header className="w-topbar">
          <div className="w-topbar-left">
            <IconButton
              icon="menu"
              label={ct('Menu', 'القائمة')}
              className="w-mobile-only"
              onClick={() => setMobileNav(true)}
            />
            {secondary ? (
              <IconButton
                icon="hash"
                label={secondaryLabel || ct('Salons', 'القنوات')}
                className="w-tablet-only"
                onClick={() => setMobileSecondary(true)}
              />
            ) : null}
            <div className="w-breadcrumbs">
              <Link to="/communaute" className="w-crumb-home">
                <Icon name="house" size={15} />
              </Link>
              <Icon name="chevron-right" size={13} />
              <span>{title || ct('Accueil', 'الرئيسية')}</span>
              {subtitle ? (
                <>
                  <Icon name="chevron-right" size={13} />
                  <span className="is-current">{subtitle}</span>
                </>
              ) : null}
            </div>
          </div>

          <div className="w-topbar-right">
            <button
              type="button"
              className="w-search-trigger"
              onClick={() => setSearchOpen(true)}
            >
              <Icon name="search" size={16} />
              <span>{ct('Rechercher…', 'بحث…')}</span>
              <kbd>Ctrl K</kbd>
            </button>
            {actions}

            <Link
              to="/communaute/notifications"
              className="w-icon-btn w-bell"
              title={ct('Notifications', 'الإشعارات')}
              aria-label={ct('Notifications', 'الإشعارات')}
            >
              <Icon name="bell" size={19} />
              {unread > 0 ? <span className="w-bell-dot">{unread}</span> : null}
            </Link>

            <Link
              to={isAuthenticated ? '/communaute/profil' : '/connexion'}
              className="w-top-user"
              title={displayName}
            >
              <Avatar
                name={displayName}
                src={user?.avatarUrl}
                size={32}
                color="#6C63FF"
              />
            </Link>
          </div>
        </header>

        <div className="w-content-wrap">
          <div className="w-content">{children}</div>
          {rightRail ? <aside className="w-right">{rightRail}</aside> : null}
        </div>
      </div>

      <MobileDock />
        <GlobalSearch open={searchOpen} onClose={closeSearch} />
    </div>
  )
}

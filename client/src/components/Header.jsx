import { useEffect, useRef, useState } from 'react'
import { LOGO_URL } from '../data'
import { useScrolled, useActiveSection, useUI } from '../ui-hooks'
import { Link } from '../router'
import { useLocation } from '../router-hooks'
import { useAuth } from '../auth-hooks'
import { useLang } from '../i18n-hooks'
import { useTheme } from '../theme-hooks'
import Icon from './Icon'

const sectionIds = [
  'accueil',
  'institutions',
  'verifier',
  'dossiers',
  'lecons',
  'quiz',
  'droits',
  'initiatives',
  'methodologie',
]

const menuLinks = [
  { id: 'accueil', icon: 'house', key: 'common.home' },
  { id: 'institutions', icon: 'landmark', key: 'nav.institutions' },
  { id: 'lecons', icon: 'book-open', key: 'nav.lessons' },
  { id: 'verifier', icon: 'search', key: 'nav.verify' },
  { id: 'dossiers', icon: 'file-text', key: 'nav.dossiers' },
  { id: 'droits', icon: 'scale', key: 'nav.rights' },
  { id: 'quiz', icon: 'brain', key: 'nav.quiz' },
  { id: 'initiatives', icon: 'users', key: 'nav.initiatives' },
  { id: 'methodologie', icon: 'shield-check', key: 'nav.methodology' },
]

const focusableSelector =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export default function Header({ lang, setLang }) {
  const scrolled = useScrolled(8)
  const active = useActiveSection(sectionIds)
  const [menuOpen, setMenuOpen] = useState(false)
  const { notify } = useUI()
  const { t, lang: contextLang, setLang: contextSetLang } = useLang()
  const { user, isAuthenticated, logout } = useAuth()
  const { pathname } = useLocation()
  const { isDark, toggleTheme } = useTheme()

  const currentLang = lang || contextLang
  const changeLang = setLang || contextSetLang
  const themeLabel =
    currentLang === 'ar'
      ? isDark
        ? 'الوضع الفاتح'
        : 'الوضع الداكن'
      : isDark
        ? 'Mode clair'
        : 'Mode sombre'
  const accountName =
    user?.firstName || user?.name || user?.email || t('common.dashboard')
  const panelId = 'waai-navigation-panel'

  const panelRef = useRef(null)
  const buttonRef = useRef(null)

  const closeMenu = () => setMenuOpen(false)

  useEffect(() => {
    if (!menuOpen) return undefined

    const panel = panelRef.current
    const button = buttonRef.current
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const focusables = () =>
      Array.from(panel?.querySelectorAll(focusableSelector) || []).filter(
        (el) => el.offsetParent !== null || el === document.activeElement,
      )

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeMenu()
        return
      }

      if (event.key !== 'Tab') return

      const items = focusables()
      if (items.length === 0) {
        event.preventDefault()
        return
      }

      const first = items[0]
      const last = items[items.length - 1]
      const activeEl = document.activeElement

      if (event.shiftKey) {
        if (activeEl === first || !panel?.contains(activeEl)) {
          event.preventDefault()
          last.focus()
        }
      } else if (activeEl === last || !panel?.contains(activeEl)) {
        event.preventDefault()
        first.focus()
      }
    }

    const onPointerDown = (event) => {
      const target = event.target
      if (panel?.contains(target)) return
      if (buttonRef.current?.contains(target)) return
      closeMenu()
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('touchstart', onPointerDown, { passive: true })

    const frame = window.requestAnimationFrame(() => {
      focusables()[0]?.focus()
    })

    return () => {
      window.cancelAnimationFrame(frame)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('touchstart', onPointerDown)
      document.body.style.overflow = previousOverflow
      button?.focus()
    }
  }, [menuOpen])

  const handleLang = (next) => {
    changeLang(next)
    if (next === 'ar') {
      notify('تم التبديل إلى العربية — مرحباً بك في وعي !')
    } else {
      notify('Bienvenue sur WAAI — version française activée.')
    }
  }

  const linkTo = (id) => {
    if (id === 'accueil') {
      return pathname === '/accueil' ? '#accueil' : '/accueil'
    }
    return pathname === '/accueil' ? `#${id}` : `/accueil#${id}`
  }

  return (
    <>
      <div className="topbar">
        <div className="wrap">
          <span>
            ● <b>Plateforme marocaine</b> — Indépendante • Neutre • Non
            partisane • Éducative
          </span>
          <span>
            اللقاح الفعّال هو <b className="topbar-red">وعي</b> الناس !
          </span>
        </div>
      </div>

      <header className={scrolled ? 'scrolled' : ''}>
        <div className="nav">
          <Link
            to={pathname === '/accueil' ? '#accueil' : '/accueil'}
            className="logo"
            aria-label="WAAI"
          >
            <span className="logo-img">
              <img src={LOGO_URL} alt="WAAI" />
            </span>
            <span className="logo-txt">
              <span className="logo-line">
                <strong>
                  WA<i>A</i>I
                </strong>
                <span className="logo-ar">وعي</span>
              </span>
              <small>CONSCIENCE • MAROC</small>
            </span>
          </Link>

          <div className="links">
            <Link
              to="/institutions"
              className={pathname.startsWith('/institutions') ? 'active' : ''}
            >
              {t('nav.institutions')}
            </Link>
            <Link
              to={linkTo('verifier')}
              className={active === 'verifier' ? 'active' : ''}
            >
              {t('nav.verify')}
            </Link>
            <Link to={linkTo('lecons')} className={active === 'lecons' ? 'active' : ''}>
              {t('nav.lessons')}
            </Link>
            <Link to={linkTo('dossiers')} className={active === 'dossiers' ? 'active' : ''}>
              {t('nav.dossiers')}
            </Link>
            <Link
              to={linkTo('methodologie')}
              className={active === 'methodologie' ? 'active' : ''}
            >
              {t('nav.methodology')}
            </Link>
            <Link
              to="/communaute"
              className={`nav-community${pathname.startsWith('/communaute') ? ' active' : ''}`}
            >
              <Icon name="users" size={15} />
              {t('nav.community')}
            </Link>
          </div>

          <div className="nav-actions">
            {isAuthenticated ? (
              <span className="nav-account">
                <Link to="/dashboard" className="nav-user-name">
                  {accountName}
                </Link>
                <button
                  type="button"
                  className="nav-logout"
                  onClick={() => logout()}
                >
                  <Icon name="log-out" size={16} />
                  <span>{t('nav.logout')}</span>
                </button>
              </span>
            ) : (
              <Link to="/connexion" className="nav-login">
                <Icon name="user" size={16} />
                <span>{t('nav.login')}</span>
              </Link>
            )}

            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              aria-pressed={isDark}
            >
              <Icon name={isDark ? 'sun' : 'moon'} size={17} />
            </button>

            <div className="lang" role="group" aria-label={t('common.language')}>
              <button
                type="button"
                className={currentLang === 'fr' ? 'on' : ''}
                onClick={() => handleLang('fr')}
                aria-pressed={currentLang === 'fr'}
              >
                FR
              </button>
              <button
                type="button"
                className={currentLang === 'ar' ? 'on' : ''}
                onClick={() => handleLang('ar')}
                aria-pressed={currentLang === 'ar'}
              >
                عربي
              </button>
            </div>

            <button
              ref={buttonRef}
              type="button"
              className={`burger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
              aria-expanded={menuOpen}
              aria-controls={panelId}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <nav
          ref={panelRef}
          id={panelId}
          className={`menu-panel ${menuOpen ? 'open' : ''}`}
          aria-label={t('nav.menu')}
          aria-hidden={!menuOpen}
        >
          <ul className="menu-list">
            {menuLinks.map((link) => (
              <li key={link.id}>
                <Link
                  to={linkTo(link.id)}
                  className={active === link.id ? 'active' : ''}
                  aria-current={active === link.id ? 'page' : undefined}
                  onClick={closeMenu}
                >
                  <Icon name={link.icon} size={18} />
                  <span>{t(link.key)}</span>
                </Link>
              </li>
            ))}
          </ul>

          <Link to="/communaute" className="menu-verify" onClick={closeMenu}>
            <Icon name="users" size={18} />
            <span>{t('nav.community')}</span>
          </Link>

          <Link to="/institutions" className="menu-verify" onClick={closeMenu}>
            <Icon name="landmark" size={18} />
            <span>{t('inst.all')}</span>
          </Link>

          <Link
            to={pathname === '/accueil' ? '#verifier' : '/accueil#verifier'}
            className="menu-verify"
            onClick={closeMenu}
          >
            <Icon name="check" size={18} />
            <span>{t('nav.verifyInfo')}</span>
          </Link>
        </nav>
      </header>
    </>
  )
}

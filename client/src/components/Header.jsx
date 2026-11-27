import { useState } from 'react'
import { LOGO_URL, navLinks } from '../data'
import { scrollToId, useActiveSection, useScrolled, useUI } from '../ui'
import Icon from './Icon'

const sectionIds = [
  'accueil',
  'institutions',
  'verifier',
  'lecons',
  'quiz',
  'initiatives',
  'methodologie',
]

const mobileLinks = [
  { id: 'institutions', icon: 'landmark', label: 'Institutions' },
  { id: 'verifier', icon: 'search', label: 'Vérifier une info' },
  { id: 'lecons', icon: 'book-open', label: 'Leçons publiées' },
  { id: 'quiz', icon: 'brain', label: 'Quiz esprit critique' },
  { id: 'droits', icon: 'scale', label: 'Droits & Démarches' },
  { id: 'initiatives', icon: 'users', label: 'Initiatives citoyennes' },
  { id: 'methodologie', icon: 'shield-check', label: 'Méthodologie' },
]

export default function Header({ lang, setLang }) {
  const scrolled = useScrolled(8)
  const active = useActiveSection(sectionIds)
  const [menuOpen, setMenuOpen] = useState(false)
  const { notify } = useUI()

  const handleLang = (l) => {
    setLang(l)
    if (l === 'ar') {
      notify('تم التبديل إلى العربية — مرحباً بك في وعي !')
    } else {
      notify('Bienvenue sur WAAI — version française activée.')
    }
  }

  const go = (id) => {
    setMenuOpen(false)
    scrollToId(id)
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
          <a
            href="#accueil"
            className="logo"
            onClick={(e) => {
              e.preventDefault()
              go('accueil')
            }}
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
          </a>

          <nav className="links">
            {navLinks.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={active === l.id ? 'active' : ''}
                onClick={(e) => {
                  e.preventDefault()
                  go(l.id)
                }}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <div className="lang">
              <button
                className={lang === 'fr' ? 'on' : ''}
                onClick={() => handleLang('fr')}
              >
                FR
              </button>
              <button
                className={lang === 'ar' ? 'on' : ''}
                onClick={() => handleLang('ar')}
              >
                عربي
              </button>
            </div>
            <button
              className="btn btn-red nav-verify"
              onClick={() => go('verifier')}
            >
              <Icon name="check" size={16} /> Vérifier une info
            </button>
            <button
              className={`burger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>

        <div className={`mobile-menu ${menuOpen ? 'show' : ''}`}>
          {mobileLinks.map((link) => (
            <a key={link.id} onClick={() => go(link.id)}>
              <Icon name={link.icon} size={18} />
              {link.label}
            </a>
          ))}
        </div>
      </header>
    </>
  )
}

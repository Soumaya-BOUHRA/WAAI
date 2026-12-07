import { Link } from '../router'
import { scrollToId, useActiveSection } from '../ui-hooks'
import Icon from './Icon'

const items = [
  { id: 'accueil', icon: 'house', label: 'Accueil' },
  { id: 'institutions', icon: 'landmark', label: 'Instit.' },
  { id: 'verifier', icon: 'search', label: 'Vérifier' },
  { id: 'quiz', icon: 'brain', label: 'Quiz' },
  { id: 'initiatives', icon: 'users', label: 'Agir' },
]

const ids = items.map((i) => i.id)

export default function MobileNav() {
  const active = useActiveSection(ids)

  return (
    <nav className="mobile-nav">
      {items.map((it) => (
        <a
          key={it.id}
          href={`#${it.id}`}
          className={active === it.id ? 'active' : ''}
          onClick={(e) => {
            e.preventDefault()
            scrollToId(it.id)
          }}
        >
          <span>
            <Icon name={it.icon} size={18} />
          </span>
          {it.label}
        </a>
      ))}
      <Link to="/communaute">
        <span>
          <Icon name="message" size={18} />
        </span>
        Communauté
      </Link>
    </nav>
  )
}

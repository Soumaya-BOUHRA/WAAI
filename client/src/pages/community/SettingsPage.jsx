import { useState } from 'react'
import { Link } from '../../router'
import { useLang } from '../../i18n-hooks'
import { useAuth } from '../../auth-hooks'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import { communities, formatCount } from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { CommunityGlyph, DemoBadge } from '../../components/community/ui'
import { AIAssistantCard } from '../../components/community/widgets'
import Icon from '../../components/Icon'

const TOGGLES = [
  { id: 'replies', fr: 'Réponses à mes messages', ar: 'الردود على رسائلي' },
  { id: 'mentions', fr: 'Mentions', ar: 'الإشارات' },
  { id: 'announcements', fr: 'Annonces des communautés', ar: 'إعلانات المجتمعات' },
  { id: 'learning', fr: 'Nouveautés d’apprentissage', ar: 'جديد التعلّم' },
]

export default function SettingsPage() {
  const ct = useCT()
  const { lang, setLang } = useLang()
  const { user, isAuthenticated } = useAuth()
  const { notify } = useUI()
  const { theme, toggleTheme, joined, toggleJoin } = useCommunity()
  const [prefs, setPrefs] = useState({ replies: true, mentions: true, announcements: true, learning: false })

  const myCommunities = communities.filter((community) => joined.has(community.slug))

  const togglePref = (id) => {
    setPrefs((current) => ({ ...current, [id]: !current[id] }))
    notify(ct('Préférence enregistrée localement.', 'تم حفظ التفضيل محليًا.'))
  }

  return (
    <CommunityLayout
      active="settings"
      title={ct('Paramètres', 'الإعدادات')}
      rightRail={
        <>
          <AIAssistantCard />
          <section className="w-widget">
            <div className="w-widget-head">
              <h3><Icon name="info" size={16} /> {ct('Statut', 'الحالة')}</h3>
            </div>
            <p className="w-muted">
              {ct(
                'Les préférences d’interface et les adhésions sont locales. Les paramètres de compte sont gérés par le backend WAAI.',
                'تفضيلات الواجهة والعضويات محلية. إعدادات الحساب يديرها خادم وعي.',
              )}
            </p>
          </section>
        </>
      }
    >
      <div className="w-page-head">
        <span className="w-eyebrow">{ct('PRÉFÉRENCES', 'التفضيلات')}</span>
        <h1>{ct('Paramètres de la communauté', 'إعدادات المجتمع')}</h1>
        <p>{ct('Personnalise ton expérience WAAI.', 'خصّص تجربتك في وعي.')}</p>
      </div>

      <div className="w-settings-grid">
        <section className="w-card">
          <h2><Icon name="sun" size={17} /> {ct('Apparence', 'المظهر')}</h2>
          <div className="w-setting-row">
            <div>
              <b>{ct('Thème', 'المظهر')}</b>
              <small>{ct('Choisis entre le mode sombre et le mode clair.', 'اختر بين الوضع الداكن والفاتح.')}</small>
            </div>
            <button type="button" className="w-theme-pill" onClick={toggleTheme}>
              <Icon name={theme === 'dark' ? 'moon' : 'sun'} size={15} />
              {theme === 'dark' ? ct('Sombre', 'داكن') : ct('Clair', 'فاتح')}
            </button>
          </div>
          <div className="w-setting-row">
            <div>
              <b>{ct('Langue', 'اللغة')}</b>
              <small>{ct('Langue de l’interface WAAI.', 'لغة واجهة وعي.')}</small>
            </div>
            <div className="w-lang-pill">
              <button type="button" className={lang === 'fr' ? 'is-active' : ''} onClick={() => setLang('fr')}>Français</button>
              <button type="button" className={lang === 'ar' ? 'is-active' : ''} onClick={() => setLang('ar')}>العربية</button>
            </div>
          </div>
        </section>

        <section className="w-card">
          <h2><Icon name="bell" size={17} /> {ct('Notifications', 'الإشعارات')}</h2>
          {TOGGLES.map((item) => (
            <div key={item.id} className="w-setting-row">
              <div>
                <b>{ct(item.fr, item.ar)}</b>
                <small>{ct('Aperçu local — non synchronisé.', 'معاينة محلية — غير متزامنة.')}</small>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={prefs[item.id]}
                className={`w-switch ${prefs[item.id] ? 'is-on' : ''}`.trim()}
                onClick={() => togglePref(item.id)}
              >
                <span />
              </button>
            </div>
          ))}
          <DemoBadge label={ct('Préférences locales', 'تفضيلات محلية')} />
        </section>

        <section className="w-card w-card-wide">
          <h2><Icon name="users" size={17} /> {ct('Mes communautés', 'مجتمعاتي')} — {formatCount(myCommunities.length)}</h2>
          {myCommunities.length ? (
            <div className="w-settings-communities">
              {myCommunities.map((community) => (
                <div key={community.slug} className="w-setting-community">
                  <Link to={`/communaute/c/${community.slug}`} className="w-setting-community-main">
                    <CommunityGlyph icon={community.icon} color={community.color} size={36} radius={10} />
                    <span>
                      <b>{community.name}</b>
                      <small>{formatCount(community.members)} {ct('membres', 'عضو')}</small>
                    </span>
                  </Link>
                  <button type="button" className="w-btn w-btn-ghost small" onClick={() => toggleJoin(community.slug)}>
                    {ct('Quitter', 'مغادرة')}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="w-muted">{ct('Tu n’as rejoint aucune communauté.', 'لم تنضم إلى أي مجتمع.')}</p>
          )}
          <Link to="/communaute/decouvrir" className="w-widget-link">{ct('Découvrir des communautés', 'استكشف المجتمعات')} <Icon name="arrow-right" size={13} /></Link>
        </section>

        <section className="w-card">
          <h2><Icon name="user" size={17} /> {ct('Compte', 'الحساب')}</h2>
          {isAuthenticated ? (
            <ul className="w-info-list">
              <li><span>{ct('Nom', 'الاسم')}</span><b>{user?.displayName || user?.name}</b></li>
              <li><span>{ct('Email', 'البريد')}</span><b>{user?.email}</b></li>
            </ul>
          ) : (
            <p className="w-muted">{ct('Tu navigues en invité.', 'أنت تتصفح كزائر.')}</p>
          )}
          <div className="w-form-actions">
            <Link to="/dashboard/settings" className="w-btn w-btn-ghost">
              <Icon name="settings" size={15} /> {ct('Paramètres du compte', 'إعدادات الحساب')}
            </Link>
            <Link to={isAuthenticated ? '/dashboard/profile' : '/connexion'} className="w-btn w-btn-primary">
              <Icon name="pen" size={15} /> {isAuthenticated ? ct('Modifier le profil', 'تعديل الملف') : ct('Se connecter', 'تسجيل الدخول')}
            </Link>
          </div>
        </section>
      </div>
    </CommunityLayout>
  )
}

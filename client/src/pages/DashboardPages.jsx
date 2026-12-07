import { useState } from 'react'
import { Link } from '../router'
import { useNavigate } from '../router-hooks'
import { LangSwitch } from '../i18n'
import { useLang } from '../i18n-hooks'
import { useAuth, useApi } from '../auth-hooks'
import { apiRequest, formatDate } from '../api'
import { Counter, Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import { LOGO_URL } from '../data'
import Icon from '../components/Icon'
import {
  Avatar,
  DashboardPageHeader,
  StatCard,
  ProgressBar,
  EmptyState,
  PageSkeleton,
  ErrorState,
  DashAlert,
  LessonTile,
  LessonModal,
  SectionTitle,
  MiniLink,
} from '../components/dashboard/Shared'

const MENU = [
  { to: '/dashboard', key: 'dash.overview', icon: 'dashboard', exact: true },
  { to: '/dashboard/profile', key: 'dash.profile', icon: 'user' },
  { to: '/dashboard/journey', key: 'dash.journey', icon: 'route' },
  { to: '/dashboard/lessons', key: 'dash.lessons', icon: 'book-open' },
  { to: '/dashboard/favorites', key: 'dash.favorites', icon: 'bookmark' },
  { to: '/dashboard/quizzes', key: 'dash.quizzes', icon: 'brain' },
  { to: '/dashboard/badges', key: 'dash.badges', icon: 'medal' },
  { to: '/dashboard/settings', key: 'dash.settings', icon: 'settings' },
]

function isActive(pathname, item) {
  if (item.exact) return pathname === item.to
  return pathname === item.to || pathname.startsWith(`${item.to}/`)
}

function pickText(field, lang) {
  return field?.[lang] || field?.fr || field?.ar || ''
}

export function DashboardLayout({ pathname, children }) {
  const { t, dir } = useLang()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <div className="dash" dir={dir}>
      <aside className={`dash-sidebar ${drawerOpen ? 'open' : ''}`}>
        <Link to="/accueil" className="dash-brand" onClick={() => setDrawerOpen(false)}>
          <span className="dash-brand-img">
            <img src={LOGO_URL} alt="WAAI" />
          </span>
          <span>
            <strong>
              WA<i>A</i>I
            </strong>
            <small>{t('auth.brandTagline')}</small>
          </span>
        </Link>

        <nav className="dash-nav" aria-label={t('dash.menu')}>
          {MENU.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={isActive(pathname, item) ? 'active' : ''}
              onClick={() => setDrawerOpen(false)}
            >
              <Icon name={item.icon} size={18} />
              <span>{t(item.key)}</span>
            </Link>
          ))}
        </nav>

        <div className="dash-sidebar-foot">
          <div className="dash-side-user">
            <Avatar user={user} size={38} />
            <div>
              <b>{user?.firstName || user?.name}</b>
              <small>{user?.email}</small>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-white btn-sm full"
            onClick={handleLogout}
          >
            <Icon name="log-out" size={15} /> {t('common.logout')}
          </button>
        </div>
      </aside>

      {drawerOpen && (
        <button
          type="button"
          className="dash-scrim"
          aria-label={t('common.close') || 'Fermer'}
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <div className="dash-main">
        <header className="dash-topbar">
          <button
            type="button"
            className="icon-btn dash-menu-btn"
            onClick={() => setDrawerOpen((value) => !value)}
            aria-label={t('dash.menu')}
            aria-expanded={drawerOpen}
          >
            <Icon name="menu" size={20} />
          </button>

          <Link to="/dashboard" className="dash-topbar-title">
            WAAI <span>{t('common.dashboard')}</span>
          </Link>

          <div className="dash-topbar-actions">
            <LangSwitch className="dash-lang" />
            <Link to="/dashboard/profile" className="dash-topbar-user">
              <Avatar user={user} size={36} />
              <span>
                <b>{user?.firstName || user?.name}</b>
                <small>{t('dash.profile')}</small>
              </span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title={t('common.logout')}
              aria-label={t('common.logout')}
            >
              <Icon name="log-out" size={18} />
            </button>
          </div>
        </header>

        <main className="dash-content">{children}</main>
      </div>
    </div>
  )
}

function useLessonActions({ reload, notify }) {
  const { t } = useLang()
  const { token } = useAuth()
  const [busyId, setBusyId] = useState(null)

  const complete = async (lesson) => {
    if (busyId) return null
    setBusyId(lesson.id)
    try {
      const result = await apiRequest(`/me/lessons/${lesson.id}/complete`, {
        method: 'POST',
        token,
      })
      notify(t('dash.lessonCompletedSuccess'))
      if (result?.newAchievements?.length) notify(t('dash.newBadge'))
      await reload()
      return result
    } catch (error) {
      notify(error?.message || t('common.error'))
      return null
    } finally {
      setBusyId(null)
    }
  }

  const favorite = async (lesson, isFavorite) => {
    if (busyId) return null
    setBusyId(lesson.id)
    try {
      await apiRequest(`/me/favorites/${lesson.id}`, {
        method: isFavorite ? 'DELETE' : 'POST',
        token,
      })
      notify(isFavorite ? t('dash.favoriteRemoved') : t('dash.favoriteAdded'))
      await reload()
      return true
    } catch (error) {
      notify(error?.message || t('common.error'))
      return null
    } finally {
      setBusyId(null)
    }
  }

  return { complete, favorite, busyId }
}

function lessonGrid({
  lessons,
  favoriteIds,
  completedIds,
  onOpen,
  onComplete,
  onFavorite,
  busyId,
  showComplete = true,
  showFavorite = true,
}) {
  return (
    <div className="dash-lessons-grid">
      {lessons.map((lesson, index) => (
        <LessonTile
          key={lesson.id}
          lesson={lesson}
          completed={completedIds?.has(lesson.id)}
          favorite={favoriteIds?.has(lesson.id)}
          showComplete={showComplete}
          showFavorite={showFavorite}
          onOpen={onOpen}
          onComplete={onComplete}
          onFavorite={onFavorite}
          busy={busyId === lesson.id}
          delay={(index % 4) * 120}
        />
      ))}
    </div>
  )
}

export function OverviewPage() {
  const { t, lang } = useLang()
  const { notify } = useUI()
  const { data, loading, error, reload } = useApi('/me/overview')
  const { complete, favorite, busyId } = useLessonActions({ reload, notify })
  const [modal, setModal] = useState(null)

  if (loading) return <PageSkeleton rows={4} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const { user, stats, continueLesson, recommended, recentLessons, recentAttempts, achievements } = data
  const favoriteIds = new Set(data.favoriteLessonIds || [])
  const completedIds = new Set(data.completedLessonIds || [])
  const earned = (achievements || []).filter((item) => item.earned)
  const name = user.firstName || user.name

  const handleComplete = async (lesson) => {
    const result = await complete(lesson)
    if (result) setModal(null)
  }

  return (
    <>
      <DashboardPageHeader
        eyebrow="WAAI"
        title={t('dash.welcome', { name })}
        description={t('dash.welcomeSub')}
        actions={
          <>
            <Link to="/dashboard/journey" className="btn btn-navy btn-sm">
              <Icon name="route" size={15} /> {t('dash.viewJourney')}
            </Link>
            <Link to="/dashboard/lessons" className="btn btn-white btn-sm">
              <Icon name="book-open" size={15} /> {t('dash.browseLessons')}
            </Link>
          </>
        }
      />

      <section className="dash-hero">
        <Reveal className="dash-profile-card">
          <Avatar user={user} size={68} />
          <div>
            <h2>{user.name}</h2>
            <p>{user.email}</p>
            <span className="chip">
              <Icon name="calendar" size={13} /> {t('dash.memberSince')}{' '}
              {formatDate(user.createdAt, lang)}
            </span>
          </div>
        </Reveal>

        <div className="dash-stats">
          <StatCard
            icon="book-open"
            label={t('dash.statsLessons')}
            value={stats.lessonsTotal}
          />
          <StatCard
            icon="badge-check"
            label={t('dash.statsCompleted')}
            value={stats.lessonsCompleted}
            tone="teal"
            delay={120}
          />
          <StatCard
            icon="bookmark"
            label={t('dash.statsFavorites')}
            value={stats.favorites}
            tone="red"
            delay={220}
          />
          <StatCard
            icon="brain"
            label={t('dash.statsQuizzes')}
            value={stats.quizzesCompleted}
            tone="navy"
            delay={330}
          />
          <StatCard
            icon="star"
            label={t('dash.statsBest')}
            value={`${stats.bestQuizPercentage}%`}
            tone="gold"
            delay={440}
          />
        </div>
      </section>

      {continueLesson && (
        <section className="dash-block">
          <SectionTitle
            icon="play"
            title={t('dash.continue')}
            action={<MiniLink to="/dashboard/journey">{t('common.seeAll')}</MiniLink>}
          />
          <Reveal className="dash-continue">
            <div className="dash-continue-copy">
              <span className="dash-eyebrow">{t('dash.continueDesc')}</span>
              <h3>{pickText(continueLesson.title, lang)}</h3>
              <p>{pickText(continueLesson.summary, lang)}</p>
              <div className="dash-continue-actions">
                <button
                  type="button"
                  className="btn btn-navy btn-sm"
                  onClick={() => setModal(continueLesson)}
                >
                  <Icon name="book-open" size={15} /> {t('dash.continueLearning')}
                </button>
                <button
                  type="button"
                  className="btn btn-white btn-sm"
                  onClick={() => favorite(continueLesson, favoriteIds.has(continueLesson.id))}
                  disabled={busyId === continueLesson.id}
                >
                  <Icon
                    name={favoriteIds.has(continueLesson.id) ? 'bookmark-check' : 'bookmark'}
                    size={15}
                  />
                  {favoriteIds.has(continueLesson.id) ? t('dash.saved') : t('dash.save')}
                </button>
              </div>
            </div>
            <div className="dash-continue-art" aria-hidden="true">
              <Icon name="book-open" size={58} />
            </div>
          </Reveal>
        </section>
      )}

      <section className="dash-block">
        <SectionTitle icon="sparkles" title={t('dash.recommended')} />
        {recommended?.length ? (
          lessonGrid({
            lessons: recommended,
            favoriteIds,
            completedIds,
            onOpen: setModal,
            onComplete: handleComplete,
            onFavorite: favorite,
            busyId,
          })
        ) : (
          <EmptyState
            icon="check"
            title={t('dash.noData')}
            description={t('dash.emptyLessons')}
          />
        )}
      </section>

      <div className="dash-two">
        <Reveal as="section" className="dash-block">
          <SectionTitle
            icon="brain"
            title={t('dash.recentQuizzes')}
            action={<MiniLink to="/dashboard/quizzes">{t('common.seeAll')}</MiniLink>}
          />
          {recentAttempts?.length ? (
            <ul className="dash-quiz-list">
              {recentAttempts.map((attempt) => (
                <li key={attempt.id}>
                  <div>
                    <b>{attempt.quiz?.title || 'WAAI'}</b>
                    <small>{formatDate(attempt.createdAt, lang)}</small>
                  </div>
                  <span className="dash-score">{attempt.score.percentage}%</span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="brain" title={t('dash.noData')} description={t('dash.emptyQuizzes')} />
          )}
        </Reveal>

        <Reveal as="section" className="dash-block" delay={120}>
          <SectionTitle
            icon="medal"
            title={t('dash.achievements')}
            action={<MiniLink to="/dashboard/badges">{t('common.seeAll')}</MiniLink>}
          />
          {earned.length ? (
            <div className="dash-badge-mini">
              {earned.slice(0, 4).map((item) => (
                <span className="dash-badge-mini-item" key={item.id}>
                  <Icon name={item.icon} size={20} />
                  <b>{pickText(item.label, lang)}</b>
                </span>
              ))}
            </div>
          ) : (
            <EmptyState icon="medal" title={t('dash.noData')} description={t('dash.emptyBadges')} />
          )}
        </Reveal>
      </div>

      {recentLessons?.length > 0 && (
        <Reveal as="section" className="dash-block">
          <SectionTitle icon="clock" title={t('dash.recentlyViewed')} />
          {lessonGrid({
            lessons: recentLessons,
            favoriteIds,
            completedIds,
            onOpen: setModal,
            onComplete: handleComplete,
            onFavorite: favorite,
            busyId,
          })}
        </Reveal>
      )}

      <LessonModal
        lesson={modal}
        onClose={() => setModal(null)}
        onComplete={handleComplete}
        onFavorite={favorite}
        favorite={modal ? favoriteIds.has(modal.id) : false}
        completed={modal ? completedIds.has(modal.id) : false}
      />
    </>
  )
}

function PasswordForm() {
  const { t } = useLang()
  const { token, user } = useAuth()
  const { notify } = useUI()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (newPassword.length < 8 || !/[0-9]/.test(newPassword)) {
      setError(t('auth.errPassword'))
      return
    }
    if (confirm !== newPassword) {
      setError(t('auth.errPasswordMatch'))
      return
    }

    setSaving(true)
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        token,
        body: {
          newPassword,
          ...(currentPassword ? { currentPassword } : {}),
        },
      })
      setCurrentPassword('')
      setNewPassword('')
      setConfirm('')
      notify(t('dash.passwordChanged'))
    } catch (err) {
      setError(err?.message || t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="dash-form" onSubmit={handleSubmit} noValidate>
      {user?.provider === 'google' && (
        <DashAlert type="info">{t('dash.noPassword')}</DashAlert>
      )}

      <label className="field">
        <span>{t('dash.currentPassword')}</span>
        <input
          className="input"
          type="password"
          value={currentPassword}
          onChange={(event) => setCurrentPassword(event.target.value)}
          autoComplete="current-password"
        />
      </label>
      <label className="field">
        <span>{t('dash.newPassword')}</span>
        <input
          className="input"
          type="password"
          value={newPassword}
          onChange={(event) => setNewPassword(event.target.value)}
          autoComplete="new-password"
        />
        <small className="field-hint">{t('auth.passwordHint')}</small>
      </label>
      <label className="field">
        <span>{t('dash.confirmNewPassword')}</span>
        <input
          className="input"
          type="password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          autoComplete="new-password"
        />
      </label>

      <DashAlert>{error}</DashAlert>

      <button type="submit" className="btn btn-navy btn-sm" disabled={saving}>
        <Icon name="lock" size={15} /> {saving ? t('common.saving') : t('dash.changePassword')}
      </button>
    </form>
  )
}

export function ProfilePage() {
  const { t, lang, setLang } = useLang()
  const { user, token, updateUser } = useAuth()
  const { notify } = useUI()
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    displayName: user?.displayName || '',
    bio: user?.bio || '',
    avatarUrl: user?.avatarUrl || '',
    language: user?.language || lang,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (key) => (event) =>
    setForm((current) => ({ ...current, [key]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) {
      setError(t('auth.errRequired'))
      return
    }

    setSaving(true)
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PATCH',
        token,
        body: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          displayName: form.displayName.trim() || undefined,
          bio: form.bio.trim(),
          avatarUrl: form.avatarUrl.trim(),
          language: form.language,
        },
      })
      updateUser(data.user)
      setLang(form.language)
      notify(t('dash.profileSaved'))
    } catch (err) {
      setError(err?.message || t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.profile')}
        title={t('dash.profile')}
        description={t('dash.profileDesc')}
      />

      <div className="dash-two">
        <Reveal as="section" className="dash-card">
          <SectionTitle icon="user" title={t('dash.settingsProfile')} />
          <form className="dash-form" onSubmit={handleSubmit} noValidate>
            <div className="field-row">
              <label className="field">
                <span>{t('auth.firstName')}</span>
                <input className="input" value={form.firstName} onChange={set('firstName')} />
              </label>
              <label className="field">
                <span>{t('auth.lastName')}</span>
                <input className="input" value={form.lastName} onChange={set('lastName')} />
              </label>
            </div>

            <label className="field">
              <span>{t('auth.displayName')}</span>
              <input className="input" value={form.displayName} onChange={set('displayName')} />
            </label>

            <label className="field">
              <span>{t('auth.email')}</span>
              <input className="input" value={user?.email || ''} readOnly />
              <small className="field-hint">{t('dash.readOnlyEmail')}</small>
            </label>

            <label className="field">
              <span>{t('dash.avatarUrl')}</span>
              <input
                className="input"
                type="url"
                value={form.avatarUrl}
                onChange={set('avatarUrl')}
                placeholder="https://…"
              />
            </label>

            <label className="field">
              <span>{t('dash.bio')}</span>
              <textarea
                className="input textarea"
                value={form.bio}
                onChange={set('bio')}
                rows={3}
                maxLength={280}
              />
            </label>

            <label className="field">
              <span>{t('common.language')}</span>
              <select className="input" value={form.language} onChange={set('language')}>
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
              </select>
            </label>

            <DashAlert>{error}</DashAlert>

            <button type="submit" className="btn btn-red btn-sm" disabled={saving}>
              <Icon name="check" size={15} /> {saving ? t('common.saving') : t('common.save')}
            </button>
          </form>
        </Reveal>

        <Reveal as="section" className="dash-card" delay={120}>
          <SectionTitle icon="lock" title={t('dash.settingsPassword')} />
          <PasswordForm />
        </Reveal>
      </div>
    </>
  )
}

export function JourneyPage() {
  const { t, lang } = useLang()
  const { notify } = useUI()
  const { data, loading, error, reload } = useApi('/me/journey')
  const { complete, favorite, busyId } = useLessonActions({ reload, notify })
  const [modal, setModal] = useState(null)

  if (loading) return <PageSkeleton rows={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const favoriteIds = new Set(data.favoriteLessonIds || [])

  const handleComplete = async (lesson) => {
    const result = await complete(lesson)
    if (result) setModal(null)
  }

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.journey')}
        title={t('dash.journey')}
        description={t('dash.journeyDesc')}
      />

      <Reveal as="section" className="dash-card dash-journey-top">
        <div>
          <span className="dash-eyebrow">{t('dash.overall')}</span>
          <h2>
            <Counter to={data.overallPercentage} suffix="%" />
          </h2>
          <p>
            {data.completedLessons} / {data.totalLessons} {t('dash.statsCompleted').toLowerCase()}
          </p>
        </div>
        <div className="dash-journey-progress">
          <ProgressBar value={data.overallPercentage} label={t('dash.progress')} />
          {data.currentPathway && (
            <p className="dash-current-path">
              <Icon name="route" size={15} /> {t('dash.currentPath')} :{' '}
              <b>{t(`cat.${data.currentPathway.category}`)}</b>
            </p>
          )}
        </div>
      </Reveal>

      <section className="dash-block">
        <SectionTitle icon="route" title={t('dash.pathways')} />
        <div className="dash-pathways">
          {data.pathways.map((pathway, index) => (
            <Reveal
              as="article"
              className="dash-pathway"
              key={pathway.category}
              delay={(index % 3) * 120}
            >
              <div className="dash-pathway-head">
                <div>
                  <h3>{t(`cat.${pathway.category}`)}</h3>
                  <p>
                    {pathway.completed} / {pathway.total} {t('dash.statsCompleted').toLowerCase()}
                  </p>
                </div>
                <span className="dash-score">{pathway.percentage}%</span>
              </div>
              <ProgressBar value={pathway.percentage} />
              {pathway.nextLesson && (
                <p className="dash-next-lesson">
                  <Icon name="arrow-right" size={14} /> {t('dash.nextLesson')} :{' '}
                  <b>{pickText(pathway.nextLesson.title, lang)}</b>
                </p>
              )}
              <div className="dash-pathway-lessons">
                {lessonGrid({
                  lessons: pathway.lessons,
                  favoriteIds,
                  completedIds: new Set(
                    pathway.lessons.filter((lesson) => lesson.completed).map((lesson) => lesson.id),
                  ),
                  onOpen: setModal,
                  onComplete: handleComplete,
                  onFavorite: favorite,
                  busyId,
                })}
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <LessonModal
        lesson={modal}
        onClose={() => setModal(null)}
        onComplete={handleComplete}
        onFavorite={favorite}
        favorite={modal ? favoriteIds.has(modal.id) : false}
        completed={Boolean(modal?.completed)}
      />
    </>
  )
}

export function MyLessonsPage() {
  const { t } = useLang()
  const { notify } = useUI()
  const { data, loading, error, reload } = useApi('/me/lessons')
  const { complete, favorite, busyId } = useLessonActions({ reload, notify })
  const [modal, setModal] = useState(null)

  if (loading) return <PageSkeleton rows={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const favoriteIds = new Set(data.favoriteLessonIds || [])
  const completedIds = new Set(data.completedLessonIds || [])

  const handleComplete = async (lesson) => {
    const result = await complete(lesson)
    if (result) setModal(null)
  }

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.lessons')}
        title={t('dash.lessons')}
        description={t('dash.lessonsDesc')}
        actions={
          <Link to="/dashboard/journey" className="btn btn-navy btn-sm">
            <Icon name="route" size={15} /> {t('dash.viewJourney')}
          </Link>
        }
      />

      {data.continueLesson && (
        <section className="dash-block">
          <SectionTitle icon="play" title={t('dash.continue')} />
          {lessonGrid({
            lessons: [data.continueLesson],
            favoriteIds,
            completedIds,
            onOpen: setModal,
            onComplete: handleComplete,
            onFavorite: favorite,
            busyId,
          })}
        </section>
      )}

      {data.recentlyViewed?.length > 0 && (
        <section className="dash-block">
          <SectionTitle icon="clock" title={t('dash.recentlyViewed')} />
          {lessonGrid({
            lessons: data.recentlyViewed,
            favoriteIds,
            completedIds,
            onOpen: setModal,
            onComplete: handleComplete,
            onFavorite: favorite,
            busyId,
          })}
        </section>
      )}

      <section className="dash-block">
        <SectionTitle icon="badge-check" title={t('dash.completedLessons')} />
        {data.completed?.length ? (
          lessonGrid({
            lessons: data.completed,
            favoriteIds,
            completedIds: new Set(data.completed.map((lesson) => lesson.id)),
            onOpen: setModal,
            onComplete: handleComplete,
            onFavorite: favorite,
            busyId,
            showComplete: false,
          })
        ) : (
          <EmptyState
            icon="book-open"
            title={t('dash.noData')}
            description={t('dash.emptyLessons')}
            action={
              <Link to="/dashboard/journey" className="btn btn-navy btn-sm">
                {t('dash.explore')}
              </Link>
            }
          />
        )}
      </section>

      <section className="dash-block">
        <SectionTitle icon="sparkles" title={t('dash.allLessons')} />
        {data.recommended?.length ? (
          lessonGrid({
            lessons: data.recommended,
            favoriteIds,
            completedIds,
            onOpen: setModal,
            onComplete: handleComplete,
            onFavorite: favorite,
            busyId,
          })
        ) : (
          <EmptyState icon="check" title={t('dash.noData')} />
        )}
      </section>

      <LessonModal
        lesson={modal}
        onClose={() => setModal(null)}
        onComplete={handleComplete}
        onFavorite={favorite}
        favorite={modal ? favoriteIds.has(modal.id) : false}
      />
    </>
  )
}

export function FavoritesPage() {
  const { t } = useLang()
  const { notify } = useUI()
  const { data, loading, error, reload } = useApi('/me/favorites')
  const { complete, favorite, busyId } = useLessonActions({ reload, notify })
  const [modal, setModal] = useState(null)

  if (loading) return <PageSkeleton rows={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const lessons = data?.lessons || []
  const favoriteIds = new Set(lessons.map((lesson) => lesson.id))
  const completedIds = new Set(data?.completedLessonIds || [])

  const handleComplete = async (lesson) => {
    const result = await complete(lesson)
    if (result) setModal(null)
  }

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.favorites')}
        title={t('dash.favorites')}
        description={t('dash.favoritesDesc')}
      />

      {lessons.length ? (
        lessonGrid({
          lessons,
          favoriteIds,
          completedIds,
          onOpen: setModal,
          onComplete: handleComplete,
          onFavorite: favorite,
          busyId,
        })
      ) : (
        <EmptyState
          icon="bookmark"
          title={t('dash.noData')}
          description={t('dash.emptyFavorites')}
          action={
            <Link to="/dashboard/journey" className="btn btn-navy btn-sm">
              {t('dash.browseLessons')}
            </Link>
          }
        />
      )}

      <LessonModal
        lesson={modal}
        onClose={() => setModal(null)}
        onComplete={handleComplete}
        onFavorite={favorite}
        favorite={modal ? favoriteIds.has(modal.id) : false}
      />
    </>
  )
}

export function QuizzesPage() {
  const { t, lang } = useLang()
  const { data, loading, error, reload } = useApi('/me/quizzes')

  if (loading) return <PageSkeleton rows={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const { attempts, stats } = data

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.quizzes')}
        title={t('dash.quizzes')}
        description={t('dash.quizzesDesc')}
        actions={
          <Link to="/accueil" className="btn btn-white btn-sm">
            <Icon name="brain" size={15} /> {t('dash.quizzes')}
          </Link>
        }
      />

      <div className="dash-stats dash-stats-3">
        <StatCard icon="brain" label={t('dash.totalAttempts')} value={stats.total} />
        <StatCard icon="star" label={t('dash.bestScore')} value={`${stats.best}%`} tone="gold" />
        <StatCard icon="trending-up" label={t('dash.averageScore')} value={`${stats.average}%`} tone="teal" />
      </div>

      <Reveal as="section" className="dash-block" delay={120}>
        <SectionTitle icon="brain" title={t('dash.quizHistory')} />
        {attempts.length ? (
          <ul className="dash-quiz-history">
            {attempts.map((attempt) => (
              <li key={attempt.id}>
                <div className="dash-quiz-history-main">
                  <b>{attempt.quiz?.title || 'WAAI'}</b>
                  <small>
                    {attempt.quiz?.language?.toUpperCase() || ''} •{' '}
                    {formatDate(attempt.createdAt, lang)}
                  </small>
                </div>
                <div className="dash-quiz-history-score">
                  <span className="dash-score">{attempt.score.percentage}%</span>
                  <small>
                    {attempt.score.correct} / {attempt.score.total}
                  </small>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon="brain" title={t('dash.noData')} description={t('dash.emptyQuizzes')} />
        )}
      </Reveal>
    </>
  )
}

export function BadgesPage() {
  const { t, lang } = useLang()
  const { data, loading, error, reload } = useApi('/me/achievements')

  if (loading) return <PageSkeleton rows={3} />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const { achievements, earnedCount, totalCount } = data

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.badges')}
        title={t('dash.badges')}
        description={t('dash.badgesDesc')}
      />

      <Reveal as="section" className="dash-card dash-badges-top">
        <div>
          <span className="dash-eyebrow">{t('dash.achievements')}</span>
          <h2>{t('dash.earned', { earned: earnedCount, total: totalCount })}</h2>
        </div>
        <ProgressBar
          value={totalCount ? Math.round((earnedCount / totalCount) * 100) : 0}
        />
      </Reveal>

      <div className="dash-badges">
        {achievements.map((item, index) => (
          <Reveal
            as="article"
            className={`dash-badge-card ${item.earned ? 'earned' : 'locked'}`}
            key={item.id}
            delay={(index % 4) * 120}
          >
            <span className="dash-badge-ic">
              <Icon name={item.icon} size={28} />
            </span>
            <h3>{pickText(item.label, lang)}</h3>
            <p>{pickText(item.description, lang)}</p>
            <span className="dash-badge-state">
              <Icon name={item.earned ? 'badge-check' : 'lock'} size={14} />
              {item.earned ? t('dash.badgeEarned') : t('dash.badgeLocked')}
            </span>
          </Reveal>
        ))}
      </div>
    </>
  )
}

export function SettingsPage() {
  const { t, lang, setLang } = useLang()
  const { user, token, updateUser, logout } = useAuth()
  const { notify } = useUI()
  const navigate = useNavigate()
  const [language, setLanguage] = useState(user?.language || lang)
  const [saving, setSaving] = useState(false)

  const saveLanguage = async () => {
    setSaving(true)
    try {
      const data = await apiRequest('/auth/profile', {
        method: 'PATCH',
        token,
        body: { language },
      })
      updateUser(data.user)
      setLang(language)
      notify(t('dash.languageSaved'))
    } catch (error) {
      notify(error?.message || t('common.error'))
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    navigate('/', { replace: true })
  }

  return (
    <>
      <DashboardPageHeader
        eyebrow={t('dash.settings')}
        title={t('dash.settings')}
        description={t('dash.settingsDesc')}
      />

      <div className="dash-two">
        <Reveal as="section" className="dash-card">
          <SectionTitle icon="globe" title={t('dash.settingsLanguage')} />
          <p className="dash-muted">{t('dash.settingsLanguageDesc')}</p>
          <div className="dash-form">
            <label className="field">
              <span>{t('common.language')}</span>
              <select
                className="input"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
              >
                <option value="fr">Français</option>
                <option value="ar">العربية</option>
              </select>
            </label>
            <button
              type="button"
              className="btn btn-navy btn-sm"
              onClick={saveLanguage}
              disabled={saving}
            >
              <Icon name="check" size={15} /> {saving ? t('common.saving') : t('common.save')}
            </button>
          </div>
        </Reveal>

        <Reveal as="section" className="dash-card" delay={120}>
          <SectionTitle icon="user" title={t('dash.accountInfo')} />
          <ul className="dash-info-list">
            <li>
              <span>{t('auth.email')}</span>
              <b>{user?.email}</b>
            </li>
            <li>
              <span>{t('dash.role')}</span>
              <b>
                {user?.role === 'admin'
                  ? t('dash.roleAdmin')
                  : user?.role === 'moderator'
                    ? t('dash.roleModerator')
                    : t('dash.roleCitizen')}
              </b>
            </li>
            <li>
              <span>{t('dash.provider')}</span>
              <b>{user?.provider === 'google' ? t('dash.google') : t('dash.local')}</b>
            </li>
            <li>
              <span>{t('dash.memberSince')}</span>
              <b>{formatDate(user?.createdAt, lang)}</b>
            </li>
          </ul>
        </Reveal>
      </div>

      <div className="dash-two">
        <Reveal as="section" className="dash-card">
          <SectionTitle icon="lock" title={t('dash.settingsPassword')} />
          <PasswordForm />
        </Reveal>

        <Reveal as="section" className="dash-card" delay={120}>
          <SectionTitle icon="bell" title={t('dash.settingsNotifications')} />
          <div className="dash-unavailable">
            <Icon name="info" size={18} />
            <p>{t('dash.notificationsSoon')}</p>
          </div>

          <SectionTitle icon="trash" title={t('dash.settingsAccount')} />
          <div className="dash-unavailable">
            <Icon name="info" size={18} />
            <p>{t('dash.deleteSoon')}</p>
          </div>

          <button type="button" className="btn btn-white btn-sm" onClick={handleLogout}>
            <Icon name="log-out" size={15} /> {t('common.logout')}
          </button>
        </Reveal>
      </div>
    </>
  )
}

export function DashboardRoutes({ pathname }) {
  let page = <OverviewPage />

  if (pathname === '/dashboard/profile') page = <ProfilePage />
  else if (pathname === '/dashboard/journey') page = <JourneyPage />
  else if (pathname === '/dashboard/lessons') page = <MyLessonsPage />
  else if (pathname === '/dashboard/favorites') page = <FavoritesPage />
  else if (pathname === '/dashboard/quizzes') page = <QuizzesPage />
  else if (pathname === '/dashboard/badges') page = <BadgesPage />
  else if (pathname === '/dashboard/settings') page = <SettingsPage />

  return <DashboardLayout pathname={pathname}>{page}</DashboardLayout>
}

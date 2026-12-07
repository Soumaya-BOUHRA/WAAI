import { useEffect, useMemo, useState } from 'react'
import { Link } from '../../router'
import { useNavigate } from '../../router-hooks'
import { apiRequest, fetchLesson, fetchLessons, formatDate } from '../../api'
import { useAuth, useApi } from '../../auth-hooks'
import { categoryLabel, levelLabel, useLang } from '../../i18n-hooks'
import { Reveal } from '../../ui'
import { useUI } from '../../ui-hooks'
import {
  discussions,
  formatRelative,
  learningChannelsByCategory,
  getCommunity,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { Badge, DemoBadge, EmptyState, ProgressBar, Skeleton } from '../../components/community/ui'
import { AIAssistantCard, TrendingTopics } from '../../components/community/widgets'
import LessonBody from '../../components/LessonBody'
import ReadingProgress from '../../components/ReadingProgress'
import Icon from '../../components/Icon'

const CATEGORIES = ['institutions', 'rights', 'social', 'economy', 'media-literacy']

const CATEGORY_META = {
  institutions: { icon: 'landmark', color: '#38BDF8' },
  rights: { icon: 'scale', color: '#F59E0B' },
  social: { icon: 'users', color: '#22C55E' },
  economy: { icon: 'briefcase', color: '#EC4899' },
  'media-literacy': { icon: 'search', color: '#A855F7' },
}

function lessonIdOf(lesson) {
  return lesson?._id || lesson?.id || ''
}

function CourseCard({ lesson, progress, onOpen, delay = 0 }) {
  const { lang, t } = useLang()
  const ct = useCT()
  const meta = CATEGORY_META[lesson.category] || CATEGORY_META.institutions
  const title = lesson.title?.[lang] || lesson.title?.fr || ''
  const summary = lesson.summary?.[lang] || lesson.summary?.fr || ''

  return (
    <Reveal as="article" className="w-course-card" delay={delay}>
      <div className="w-course-top" style={{ background: `linear-gradient(135deg, ${meta.color}22, transparent)` }}>
        <span className="w-course-icon" style={{ color: meta.color, background: `${meta.color}1f` }}>
          <Icon name={meta.icon} size={20} />
        </span>
        <div className="w-course-badges">
          <Badge tone="info">{categoryLabel(t, lesson.category)}</Badge>
          <Badge tone="default">{levelLabel(t, lesson.level)}</Badge>
        </div>
      </div>
      <h3>{title}</h3>
      <p>{summary}</p>
      <div className="w-course-meta">
        <span><Icon name="link" size={13} /> {lesson.sources?.length ?? lesson.sourcesCount ?? 0} {ct('sources', 'مصادر')}</span>
        <span><Icon name="calendar" size={13} /> {formatDate(lesson.updatedAt, lang)}</span>
      </div>
      {typeof progress === 'number' ? <ProgressBar value={progress} /> : null}
      <div className="w-course-actions">
        <button type="button" className="w-btn w-btn-primary" onClick={() => onOpen(lesson)}>
          <Icon name="book-open" size={15} /> {ct('Ouvrir', 'افتح')}
        </button>
        <Link to={`/communaute/apprentissage/${lesson.slug}`} className="w-btn w-btn-ghost">
          {ct('Détails', 'التفاصيل')} <Icon name="arrow-right" size={14} />
        </Link>
      </div>
    </Reveal>
  )
}

export function LearningPage({ onOpenCourse }) {
  const { lang, t } = useLang()
  const ct = useCT()
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const [state, setState] = useState({ loading: true, lessons: [], error: '' })
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const progressApi = useApi(isAuthenticated ? '/me/lessons' : null, { enabled: isAuthenticated })

  useEffect(() => {
    let alive = true
    fetchLessons({ limit: 24 })
      .then((data) => {
        if (!alive) return
        const lessons = Array.isArray(data?.lessons) ? data.lessons : []
        setState({ loading: false, lessons, error: '' })
      })
      .catch((error) => {
        if (alive) setState({ loading: false, lessons: [], error: error?.message || '' })
      })
    return () => {
      alive = false
    }
  }, [])

  const completed = new Set(progressApi.data?.completedLessonIds || [])
  const favorites = new Set(progressApi.data?.favoriteLessonIds || [])
  const openCourse =
    onOpenCourse ||
    ((lesson) => navigate(`/communaute/apprentissage/${lesson.slug}`))

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.lessons.filter((lesson) => {
      const matchesCategory = category === 'all' || lesson.category === category
      const title = lesson.title?.[lang] || lesson.title?.fr || ''
      const summary = lesson.summary?.[lang] || lesson.summary?.fr || ''
      const matchesQuery = !q || title.toLowerCase().includes(q) || summary.toLowerCase().includes(q)
      return matchesCategory && matchesQuery
    })
  }, [state.lessons, category, query, lang])

  const rightRail = (
    <>
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="route" size={16} /> {ct('Parcours', 'المسارات')}</h3>
        </div>
        <ul className="w-path-list">
          {CATEGORIES.map((cat) => {
            const total = state.lessons.filter((lesson) => lesson.category === cat).length
            const done = state.lessons.filter((lesson) => lesson.category === cat && completed.has(lesson.id)).length
            const pct = total ? Math.round((done / total) * 100) : 0
            return (
              <li key={cat}>
                <button type="button" onClick={() => setCategory(cat)}>
                  <span>{categoryLabel(t, cat)}</span>
                  <small>{done}/{total}</small>
                  <span className="w-path-bar">
                    <i style={{ '--progress': pct / 100 }} />
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
        {!isAuthenticated ? (
          <Link to="/connexion" className="w-widget-link">{ct('Connecte-toi pour suivre ta progression', 'سجّل الدخول لتتبع تقدمك')}</Link>
        ) : null}
      </section>
      <AIAssistantCard />
      <TrendingTopics />
    </>
  )

  return (
    <CommunityLayout active="learning" title={ct('Apprentissage', 'التعلّم')} rightRail={rightRail}>
      <Reveal className="w-page-head w-page-head-row">
        <div>
          <span className="w-eyebrow">{ct('SAVOIR CIVIQUE', 'المعرفة المدنية')}</span>
          <h1>{ct('Apprends à ton rythme', 'تعلّم على وتيرتك')}</h1>
          <p>
            {ct(
              'Leçons et parcours civiques WAAI connectés au backend, avec sources et progression.',
              'دروس ومسارات مدنية متصلة بخادم وعي، مع المصادر والتقدم.',
            )}
          </p>
        </div>
        <Link to="/dashboard/journey" className="w-btn w-btn-ghost">
          <Icon name="route" size={15} /> {ct('Mon parcours', 'مساري')}
        </Link>
      </Reveal>

      <Reveal className="w-learning-toolbar" delay={80}>
        <div className="w-category-chips">
          <button type="button" className={category === 'all' ? 'is-active' : ''} onClick={() => setCategory('all')}>
            {ct('Tout', 'الكل')}
          </button>
          {CATEGORIES.map((cat) => (
            <button key={cat} type="button" className={category === cat ? 'is-active' : ''} onClick={() => setCategory(cat)}>
              <Icon name={CATEGORY_META[cat].icon} size={14} /> {categoryLabel(t, cat)}
            </button>
          ))}
        </div>
        <div className="w-search-box small">
          <Icon name="search" size={15} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={ct('Rechercher une leçon…', 'ابحث عن درس…')} aria-label={ct('Rechercher une leçon', 'ابحث عن درس')} />
        </div>
      </Reveal>

      {state.loading ? (
        <div className="w-course-grid">
          {Array.from({ length: 6 }).map((_, index) => <Skeleton key={index} lines={4} />)}
        </div>
      ) : state.error ? (
        <EmptyState icon="alert" title={ct('Leçons indisponibles', 'الدروس غير متاحة')} description={state.error} />
      ) : filtered.length ? (
        <div className="w-course-grid">
          {filtered.map((lesson, index) => (
            <CourseCard
              key={lesson.slug}
              lesson={lesson}
              progress={completed.has(lessonIdOf(lesson)) ? 100 : favorites.has(lessonIdOf(lesson)) ? 35 : undefined}
              onOpen={openCourse}
              delay={Math.min(index, 5) * 120}
            />
          ))}
        </div>
      ) : (
        <EmptyState icon="graduation-cap" title={ct('Aucune leçon', 'لا دروس')} description={ct('Aucune leçon ne correspond à ta recherche.', 'لا درس يطابق بحثك.')} />
      )}
    </CommunityLayout>
  )
}

export function CourseDetailPage({ slug }) {
  const { lang, t } = useLang()
  const ct = useCT()
  const { token, isAuthenticated } = useAuth()
  const { notify } = useUI()
  const [state, setState] = useState({ slug: null, lesson: null, error: '' })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    fetchLesson(slug)
      .then((lesson) => {
        if (alive) setState({ slug, lesson, error: '' })
      })
      .catch((error) => {
        if (alive) setState({ slug, lesson: null, error: error?.message || '' })
      })
    return () => {
      alive = false
    }
  }, [slug])

  const loading = state.slug !== slug
  const lesson = state.slug === slug ? state.lesson : null
  const error = state.slug === slug ? state.error : ''
  const lessonId = lessonIdOf(lesson)
  const category = lesson?.category || 'institutions'
  const meta = CATEGORY_META[category] || CATEGORY_META.institutions
  const channels = learningChannelsByCategory[category] || []
  const related = discussions.filter((item) => item.tags.some((tag) => (lesson?.title?.fr || '').toLowerCase().includes(tag.toLowerCase()))).slice(0, 3)
  const fallbackRelated = related.length ? related : discussions.slice(0, 2)

  const complete = async () => {
    if (!isAuthenticated || !lessonId) {
      notify(ct('Connecte-toi pour enregistrer ta progression.', 'سجّل الدخول لحفظ تقدمك.'))
      return
    }
    setBusy(true)
    try {
      const result = await apiRequest(`/me/lessons/${lessonId}/complete`, { method: 'POST', token })
      notify(ct('Leçon marquée comme terminée.', 'تم تعليم الدرس كمكتمل.'))
      if (result?.newAchievements?.length) notify(ct('Nouveau badge débloqué !', 'شارة جديدة!'))
    } catch (error) {
      notify(error?.message || ct('Erreur.', 'خطأ.'))
    } finally {
      setBusy(false)
    }
  }

  const favorite = async () => {
    if (!isAuthenticated || !lessonId) {
      notify(ct('Connecte-toi pour sauvegarder.', 'سجّل الدخول للحفظ.'))
      return
    }
    setBusy(true)
    try {
      await apiRequest(`/me/favorites/${lessonId}`, { method: 'POST', token })
      notify(ct('Leçon sauvegardée.', 'تم حفظ الدرس.'))
    } catch (error) {
      notify(error?.message || ct('Erreur.', 'خطأ.'))
    } finally {
      setBusy(false)
    }
  }

  const rightRail = (
    <>
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="hash" size={16} /> {ct('Discussions liées', 'نقاشات ذات صلة')}</h3>
        </div>
        <ul className="w-related-channels">
          {channels.map((channel) => {
            const community = getCommunity(channel.community)
            return (
              <li key={`${channel.community}-${channel.slug}`}>
                <Link to={`/communaute/c/${channel.community}/${channel.slug}`}>
                  <Icon name="hash" size={14} />
                  <span>{channel.label.replace(/^#/, '')}</span>
                  {community ? <small>{community.name}</small> : null}
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
      <AIAssistantCard />
    </>
  )

  return (
    <>
      <ReadingProgress />
      <CommunityLayout
        active="learning"
        title={ct('Apprentissage', 'التعلّم')}
        subtitle={lesson ? lesson.title?.[lang] || lesson.title?.fr : ''}
        rightRail={rightRail}
      >
      <Link to="/communaute/apprentissage" className="w-back-link">
        <Icon name="chevron-left" size={15} /> {ct('Retour à l’apprentissage', 'عودة للتعلّم')}
      </Link>

      {loading ? (
        <div className="w-card"><Skeleton lines={6} /></div>
      ) : error ? (
        <EmptyState
          icon="alert"
          title={ct('Leçon introuvable', 'الدرس غير موجود')}
          description={error}
          action={<Link to="/communaute/apprentissage" className="w-btn w-btn-primary">{ct('Retour', 'رجوع')}</Link>}
        />
      ) : lesson ? (
        <article className="w-course-detail">
          <Reveal className="w-course-detail-hero" style={{ background: `linear-gradient(135deg, ${meta.color}22, transparent)` }}>
            <span className="w-course-icon large" style={{ color: meta.color, background: `${meta.color}1f` }}>
              <Icon name={meta.icon} size={30} />
            </span>
            <div>
              <div className="w-course-badges">
                <Badge tone="info">{categoryLabel(t, lesson.category)}</Badge>
                <Badge tone="default">{levelLabel(t, lesson.level)}</Badge>
                {lesson.needsReview ? <Badge tone="warning" icon="alert">{ct('À vérifier', 'للمراجعة')}</Badge> : <Badge tone="success" icon="shield-check">{ct('Vérifié', 'موثوق')}</Badge>}
              </div>
              <h1>{lesson.title?.[lang] || lesson.title?.fr}</h1>
              <p>{lesson.summary?.[lang] || lesson.summary?.fr}</p>
              <small className="w-muted">{ct('Dernière mise à jour', 'آخر تحديث')} · {formatDate(lesson.updatedAt, lang)}</small>
            </div>
          </Reveal>

          <Reveal className="w-course-detail-actions" delay={80}>
            <button type="button" className="w-btn w-btn-primary" onClick={complete} disabled={busy}>
              <Icon name="check" size={15} /> {ct('Marquer comme terminé', 'تعليم كمكتمل')}
            </button>
            <button type="button" className="w-btn w-btn-ghost" onClick={favorite} disabled={busy}>
              <Icon name="bookmark" size={15} /> {ct('Sauvegarder', 'حفظ')}
            </button>
            <Link to={`/communaute/assistant`} className="w-btn w-btn-ghost">
              <Icon name="sparkles" size={15} /> {ct('Demander à l’IA', 'اسأل الذكاء')}
            </Link>
          </Reveal>

          <Reveal className="w-course-detail-body" delay={140}>
            <LessonBody lesson={lesson} />
          </Reveal>

          <Reveal as="section" className="w-related" delay={200}>
            <h2>{ct('Discussions liées', 'نقاشات ذات صلة')}</h2>
            <div className="w-discussion-list">
              {fallbackRelated.map((item) => (
                <Link key={item.id} to={`/communaute/forum/${item.id}`} className="w-discussion-card compact">
                  <div className="w-discussion-card-main">
                    <h3>{item.title}</h3>
                    <small>{formatRelative(item.createdAt)} · {item.responses} {ct('réponses', 'ردود')}</small>
                  </div>
                  <Icon name="chevron-right" size={16} />
                </Link>
              ))}
            </div>
          </Reveal>

          <DemoBadge label={ct('Leçon connectée au backend WAAI', 'درس متصل بخادم وعي')} />
        </article>
      ) : null}
      </CommunityLayout>
    </>
  )
}

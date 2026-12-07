import { useEffect, useMemo, useState } from 'react'
import { Link } from '../../router'
import { useLocation, useNavigate } from '../../router-hooks'
import { fetchInstitutions, fetchLessons } from '../../api'
import { useLang } from '../../i18n-hooks'
import {
  communities,
  discussions,
  feedPosts,
  formatCount,
  formatRelative,
  getCommunity,
} from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { Avatar, Badge, CommunityGlyph, EmptyState, Skeleton } from '../../components/community/ui'
import { AIAssistantCard, TrendingTopics } from '../../components/community/widgets'
import Icon from '../../components/Icon'

function Section({ icon, title, count, children }) {
  if (!count) return null
  return (
    <section className="w-search-section">
      <h2><Icon name={icon} size={17} /> {title} <span>{count}</span></h2>
      <div className="w-search-section-body">{children}</div>
    </section>
  )
}

export default function SearchPage() {
  const ct = useCT()
  const { lang } = useLang()
  const { search } = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(search).get('q') || ''
  const [input, setInput] = useState(query)
  const [prevQuery, setPrevQuery] = useState(query)
  const [state, setState] = useState({ loadedQuery: '', lessons: [], institutions: [] })

  if (query !== prevQuery) {
    setPrevQuery(query)
    setInput(query)
  }

  useEffect(() => {
    if (!query.trim()) return undefined
    let alive = true
    Promise.all([
      fetchLessons({ limit: 12, search: query }).catch(() => null),
      fetchInstitutions().catch(() => null),
    ]).then(([lessons, institutions]) => {
      if (!alive) return
      const q = query.trim().toLowerCase()
      setState({
        loadedQuery: query,
        lessons: Array.isArray(lessons?.lessons) ? lessons.lessons : [],
        institutions: (Array.isArray(institutions?.institutions) ? institutions.institutions : []).filter(
          (item) =>
            (item.name?.fr || '').toLowerCase().includes(q) ||
            (item.name?.ar || '').toLowerCase().includes(q) ||
            (item.tagline?.fr || '').toLowerCase().includes(q),
        ),
      })
    })
    return () => {
      alive = false
    }
  }, [query])

  const loading = Boolean(query.trim()) && state.loadedQuery !== query
  const results =
    state.loadedQuery === query
      ? state
      : { loadedQuery: query, lessons: [], institutions: [] }

  const demo = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return { communities: [], posts: [], discussions: [], members: [] }
    const match = (value) => String(value || '').toLowerCase().includes(q)
    const members = []
    communities.forEach((community) => {
      ;(community.membersSample || []).forEach((member) => {
        if (match(member.name) && !members.find((item) => item.name === member.name)) {
          members.push({ ...member, community })
        }
      })
    })
    return {
      communities: communities.filter((c) => match(c.name) || match(c.description) || c.tags.some(match)),
      posts: feedPosts.filter((p) => match(p.title) || match(p.body) || p.tags.some(match)),
      discussions: discussions.filter((d) => match(d.title) || match(d.body) || d.tags.some(match)),
      members: members.slice(0, 8),
    }
  }, [query])

  const total =
    demo.communities.length +
    demo.posts.length +
    demo.discussions.length +
    demo.members.length +
    results.lessons.length +
    results.institutions.length

  const submit = (event) => {
    event.preventDefault()
    navigate(`/communaute/recherche?q=${encodeURIComponent(input.trim())}`)
  }

  const rightRail = (
    <>
      <AIAssistantCard />
      <TrendingTopics />
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="info" size={16} /> {ct('Recherche', 'البحث')}</h3>
        </div>
        <p className="w-muted">
          {ct(
            'La recherche couvre les communautés (aperçu), les leçons et institutions (backend WAAI).',
            'يشمل البحث المجتمعات (معاينة) والدروس والمؤسسات (خادم وعي).',
          )}
        </p>
      </section>
    </>
  )

  return (
    <CommunityLayout active="search" title={ct('Recherche', 'البحث')} rightRail={rightRail}>
      <div className="w-page-head">
        <span className="w-eyebrow">{ct('RECHERCHE GLOBALE', 'البحث الشامل')}</span>
        <h1>{ct('Rechercher dans WAAI', 'ابحث في وعي')}</h1>
        <p>{ct('Communautés, publications, discussions, leçons, institutions et membres.', 'المجتمعات والمنشورات والنقاشات والدروس والمؤسسات والأعضاء.')}</p>
      </div>

      <form className="w-search-page-box" onSubmit={submit}>
        <Icon name="search" size={20} />
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder={ct('Que cherches-tu ?', 'عن ماذا تبحث؟')}
          aria-label={ct('Rechercher', 'بحث')}
        />
        <button type="submit" className="w-btn w-btn-primary">{ct('Rechercher', 'بحث')}</button>
      </form>

      {!query.trim() ? (
        <EmptyState
          icon="search"
          title={ct('Commence ta recherche', 'ابدأ بحثك')}
          description={ct('Saisis un mot-clé pour explorer la communauté et les ressources civiques.', 'أدخل كلمة مفتاحية لاستكشاف المجتمع والموارد المدنية.')}
        />
      ) : loading ? (
        <div className="w-search-section">
          <Skeleton lines={5} />
        </div>
      ) : total === 0 ? (
        <EmptyState
          icon="search"
          title={ct('Aucun résultat', 'لا نتائج')}
          description={ct(`Rien ne correspond à « ${query} ».`, `لا شيء يطابق « ${query} ».`)}
        />
      ) : (
        <div className="w-search-page-results">
          <p className="w-search-total">
            {total} {ct('résultats pour', 'نتيجة لـ')} « <b>{query}</b> »
          </p>

          <Section icon="users" title={ct('Communautés', 'المجتمعات')} count={demo.communities.length}>
            {demo.communities.map((community) => (
              <Link key={community.slug} to={`/communaute/c/${community.slug}`} className="w-search-result-row">
                <CommunityGlyph icon={community.icon} color={community.color} size={38} radius={11} />
                <span>
                  <b>{community.name}</b>
                  <small>{community.description}</small>
                </span>
                <span className="w-search-result-meta">{formatCount(community.members)} {ct('membres', 'عضو')}</span>
              </Link>
            ))}
          </Section>

          <Section icon="file-text" title={ct('Publications', 'المنشورات')} count={demo.posts.length}>
            {demo.posts.map((post) => (
              <Link key={post.id} to="/communaute" className="w-search-result-row">
                <span className="w-search-result-icon"><Icon name="file-text" size={17} /></span>
                <span>
                  <b>{post.title}</b>
                  <small>{getCommunity(post.community)?.name} · {formatRelative(post.createdAt)}</small>
                </span>
              </Link>
            ))}
          </Section>

          <Section icon="message-square" title={ct('Discussions', 'النقاشات')} count={demo.discussions.length}>
            {demo.discussions.map((item) => (
              <Link key={item.id} to={`/communaute/forum/${item.id}`} className="w-search-result-row">
                <span className="w-search-result-icon"><Icon name="message-square" size={17} /></span>
                <span>
                  <b>{item.title}</b>
                  <small>{item.category} · {item.responses} {ct('réponses', 'ردود')}</small>
                </span>
              </Link>
            ))}
          </Section>

          <Section icon="graduation-cap" title={ct('Leçons (backend)', 'الدروس (الخادم)')} count={results.lessons.length}>
            {results.lessons.map((lesson) => (
              <Link key={lesson.slug} to={`/communaute/apprentissage/${lesson.slug}`} className="w-search-result-row">
                <span className="w-search-result-icon"><Icon name="book-open" size={17} /></span>
                <span>
                  <b>{lesson.title?.[lang] || lesson.title?.fr}</b>
                  <small>{lesson.summary?.[lang] || lesson.summary?.fr}</small>
                </span>
                <Badge tone="success">{ct('Leçon', 'درس')}</Badge>
              </Link>
            ))}
          </Section>

          <Section icon="landmark" title={ct('Institutions (backend)', 'المؤسسات (الخادم)')} count={results.institutions.length}>
            {results.institutions.map((institution) => (
              <Link key={institution.slug} to={`/institutions/${institution.slug}`} className="w-search-result-row">
                <span className="w-search-result-icon"><Icon name={institution.icon || 'landmark'} size={17} /></span>
                <span>
                  <b>{institution.name?.fr || institution.name?.ar}</b>
                  <small>{institution.tagline?.fr || institution.tagline?.ar}</small>
                </span>
                <Badge tone="info">{ct('Institution', 'مؤسسة')}</Badge>
              </Link>
            ))}
          </Section>

          <Section icon="user" title={ct('Membres', 'الأعضاء')} count={demo.members.length}>
            {demo.members.map((member) => (
              <div key={`${member.name}-${member.community.slug}`} className="w-search-result-row">
                <Avatar name={member.name} color={member.color} size={38} />
                <span>
                  <b>{member.name}</b>
                  <small>{member.role} · {member.community.name}</small>
                </span>
              </div>
            ))}
          </Section>
        </div>
      )}
    </CommunityLayout>
  )
}

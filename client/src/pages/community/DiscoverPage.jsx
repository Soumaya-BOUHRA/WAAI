import { useMemo, useState } from 'react'
import { Reveal } from '../../ui'
import { useUI } from '../../ui-hooks'
import { useCommunity } from '../../community/store-hooks'
import { categories, communities } from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import CommunityCard from '../../components/community/CommunityCard'
import { SectionTitle, EmptyState } from '../../components/community/ui'
import { AIAssistantCard, TrendingTopics } from '../../components/community/widgets'
import Icon from '../../components/Icon'

export default function DiscoverPage() {
  const ct = useCT()
  const { notify } = useUI()
  const { isJoined, toggleJoin } = useCommunity()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')

  const join = (slug) => {
    const joined = toggleJoin(slug)
    notify(
      joined
        ? ct('Communauté rejointe (aperçu local).', 'تم الانضمام للمجتمع (معاينة محلية).')
        : ct('Tu as quitté la communauté (aperçu local).', 'لقد غادرت المجتمع (معاينة محلية).'),
    )
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return communities.filter((community) => {
      const matchesCategory = category === 'all' || community.category === category
      const matchesQuery =
        !q ||
        community.name.toLowerCase().includes(q) ||
        community.description.toLowerCase().includes(q) ||
        community.tags.some((tag) => tag.toLowerCase().includes(q))
      return matchesCategory && matchesQuery
    })
  }, [query, category])

  const popular = filtered.filter((item) => item.featured)
  const others = filtered.filter((item) => !item.featured)

  const rightRail = (
    <>
      <AIAssistantCard />
      <TrendingTopics />
      <section className="w-widget">
        <div className="w-widget-head">
          <h3>
            <Icon name="info" size={16} /> {ct('Comment ça marche', 'كيف يعمل')}
          </h3>
        </div>
        <ol className="w-rule-list">
          <li>{ct('Explore les communautés par thème civique.', 'استكشف المجتمعات حسب الموضوع المدني.')}</li>
          <li>{ct('Rejoins celles qui t’intéressent.', 'انضم إلى ما يهمك.')}</li>
          <li>{ct('Participe, pose des questions et partage tes sources.', 'شارك واطرح الأسئلة وشارك مصادرك.')}</li>
        </ol>
      </section>
    </>
  )

  return (
    <CommunityLayout active="discover" title={ct('Découvrir', 'استكشف')} rightRail={rightRail}>
      <Reveal className="w-page-head">
        <span className="w-eyebrow">{ct('EXPLORER', 'استكشاف')}</span>
        <h1>{ct('Découvre les communautés WAAI', 'اكتشف مجتمعات وعي')}</h1>
        <p>
          {ct(
            'Des espaces dédiés à la vie civique, aux droits, à l’éducation, à l’environnement et plus encore.',
            'مساحات مخصصة للحياة المدنية والحقوق والتعليم والبيئة والمزيد.',
          )}
        </p>
      </Reveal>

      <Reveal className="w-discover-toolbar" delay={80}>
        <div className="w-search-box">
          <Icon name="search" size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={ct('Rechercher une communauté…', 'ابحث عن مجتمع…')}
            aria-label={ct('Rechercher une communauté', 'ابحث عن مجتمع')}
          />
          {query ? (
            <button type="button" onClick={() => setQuery('')} aria-label={ct('Effacer', 'مسح')}>
              <Icon name="x" size={15} />
            </button>
          ) : null}
        </div>
        <div className="w-category-chips">
          <button
            type="button"
            className={category === 'all' ? 'is-active' : ''}
            onClick={() => setCategory('all')}
          >
            {ct('Tout', 'الكل')}
          </button>
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              className={category === item.id ? 'is-active' : ''}
              onClick={() => setCategory(item.id)}
            >
              <span>{item.emoji}</span> {ct(item.label, item.labelAr)}
            </button>
          ))}
        </div>
      </Reveal>

      {!filtered.length ? (
        <EmptyState
          icon="search"
          title={ct('Aucune communauté trouvée', 'لم يتم العثور على مجتمع')}
          description={ct('Essaie un autre mot-clé ou une autre catégorie.', 'جرّب كلمة أخرى أو فئة أخرى.')}
          action={
            <button
              type="button"
              className="w-btn w-btn-primary"
              onClick={() => {
                setQuery('')
                setCategory('all')
              }}
            >
              {ct('Réinitialiser', 'إعادة تعيين')}
            </button>
          }
        />
      ) : (
        <>
          {popular.length ? (
            <section className="w-discover-section">
              <SectionTitle
                icon="flame"
                title={ct('Communautés populaires', 'مجتمعات شائعة')}
                description={ct('Les espaces les plus actifs en ce moment.', 'أكثر المساحات نشاطًا الآن.')}
              />
              <div className="w-community-grid">
                {popular.map((community, index) => (
                  <CommunityCard
                    key={community.slug}
                    community={community}
                    joined={isJoined(community.slug)}
                    onJoin={join}
                    delay={Math.min(index, 4) * 120}
                  />
                ))}
              </div>
            </section>
          ) : null}

          {others.length ? (
            <section className="w-discover-section">
              <SectionTitle
                icon="compass"
                title={ct('Toutes les communautés', 'كل المجتمعات')}
                description={`${filtered.length} ${ct('communautés disponibles', 'مجتمعات متاحة')}`}
              />
              <div className="w-community-grid">
                {others.map((community, index) => (
                  <CommunityCard
                    key={community.slug}
                    community={community}
                    joined={isJoined(community.slug)}
                    onJoin={join}
                    delay={Math.min(index, 4) * 120}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </CommunityLayout>
  )
}

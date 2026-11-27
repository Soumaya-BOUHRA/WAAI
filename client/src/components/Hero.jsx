import { useEffect, useState } from 'react'
import { fetchStats } from '../api'
import { Counter, Reveal, scrollToId, useUI } from '../ui'
import Icon, { MoroccoFlag } from './Icon'

const METRICS = [
  {
    key: 'lessons',
    icon: 'book-open',
    label: { fr: 'Leçons publiées', ar: 'دروس منشورة' },
  },
  {
    key: 'factChecks',
    icon: 'shield-check',
    label: { fr: 'Analyses de vérification', ar: 'تحليلات تحقق' },
  },
  {
    key: 'users',
    icon: 'users',
    label: { fr: 'Comptes citoyens', ar: 'حسابات مواطنة' },
  },
  {
    key: 'initiatives',
    icon: 'trophy',
    label: { fr: 'Initiatives locales', ar: 'مبادرات محلية' },
  },
]

const MINIMUMS = { lessons: 10, factChecks: 10, users: 25, initiatives: 5 }

const copy = {
  fr: {
    eyebrow: 'NOUVEAU • En Français & Arabe',
    h1: (
      <>
        Comprendre.
        <br />
        Vérifier. <span className="r">Participer.</span>
        <br />
        <span className="t">C’est ça, WAAI.</span>
      </>
    ),
    lead: (
      <>
        WAAI t’aide à comprendre tes institutions, tes droits, l’économie et la
        société — sans propagande, sans parti. Chaque contenu indique ses
        sources et sa date de mise à jour.{' '}
        <b>Bghiti tfhem, machi ghir tsma3 ?</b> Commence ici.
      </>
    ),
    searchPlaceholder: 'Chnou bghiti tfhem lyoum ? ex: AMO, élections, commune...',
    searchBtn: 'Chercher',
    popular: 'Populaire :',
    cta1: 'Découvrir les institutions',
    trust: (
      <>
        <span>
          <Icon name="check" size={14} /> Aucune affiliation politique
        </span>
        <span>
          <Icon name="check" size={14} /> Gratuit pour tous
        </span>
        <span>
          <Icon name="alert" size={14} /> Contenu en cours de vérification
        </span>
      </>
    ),
    statsNote: 'Chiffres lus en direct depuis l’API WAAI.',
  },
  ar: {
    eyebrow: 'جديد • بالعربية والفرنسية',
    h1: (
      <>
        افهم. تحقق. <span className="r">شارك.</span>
        <br />
        <span className="t">هذا هو وعي.</span>
      </>
    ),
    lead: (
      <>
        منصة مغربية مستقلة كتعاونك تفهم المؤسسات والحقوق والاقتصاد — بلا دعاية،
        بلا حزب. كل محتوى كيوضح مصادرو وتاريخ آخر تحديث.{' '}
        <b>بغيتي تفهم، ماشي غير تسمع؟</b>
      </>
    ),
    searchPlaceholder: 'شنو بغيتي تفهم اليوم ؟ مثال: AMO، الانتخابات، الجماعة...',
    searchBtn: 'بحث',
    popular: 'الأكثر بحثاً :',
    cta1: 'اكتشف المؤسسات',
    trust: (
      <>
        <span>
          <Icon name="check" size={14} /> بلا انتماء سياسي
        </span>
        <span>
          <Icon name="check" size={14} /> مجاني للجميع
        </span>
        <span>
          <Icon name="alert" size={14} /> محتوى قيد التحقق
        </span>
      </>
    ),
    statsNote: 'أرقام مقروءة مباشرة من واجهة WAAI.',
  },
}

const tags = ['AMO', 'Parlement', 'Eau', 'Emploi', 'Fact-check']
const tagLabels = {
  AMO: 'AMO Santé',
  Parlement: 'Parlement',
  Eau: 'Eau & Sécheresse',
  Emploi: 'Emploi jeunes',
  'Fact-check': 'Fact-check',
}

export default function Hero({ lang, onSearch }) {
  const t = copy[lang]
  const [value, setValue] = useState('')
  const [statsData, setStatsData] = useState(null)
  const { notify } = useUI()

  useEffect(() => {
    let alive = true
    fetchStats()
      .then((data) => {
        if (alive) setStatsData(data)
      })
      .catch(() => {
        if (alive) setStatsData(null)
      })
    return () => {
      alive = false
    }
  }, [])

  const submit = (q) => {
    const term = (q ?? value).trim()
    if (!term) {
      notify('Écris un mot : AMO, Parlement, Eau, Emploi…')
      return
    }
    onSearch(term)
  }

  const visibleStats = statsData
    ? METRICS.filter(
        (metric) => Number(statsData[metric.key]) >= MINIMUMS[metric.key],
      )
    : []
  const showStats = visibleStats.length >= 2

  return (
    <section className="hero" id="accueil">
      <div className="pattern" />
      <div className="aurora aurora-1" />
      <div className="aurora aurora-2" />
      <div className="hero-ring hero-ring-1" />
      <div className="hero-ring hero-ring-2" />

      <div className="hero-wrap">
        <div className="hero-copy">
          <span className="eyebrow hero-anim" style={{ '--i': 0 }}>
            <span className="dot" /> {t.eyebrow} &nbsp;
            <MoroccoFlag width={18} /> Maroc
          </span>
          <h1 className="hero-anim" style={{ '--i': 1 }} lang={lang}>
            {t.h1}
          </h1>
          <p className="ar-big hero-anim" style={{ '--i': 2 }}>
            اللقاح الفعّال هو <b>وعي</b> الناس !
          </p>
          <p className="lead hero-anim" style={{ '--i': 3 }}>
            {t.lead}
          </p>

          <div className="searchbar hero-anim" style={{ '--i': 4 }}>
            <input
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submit()}
              placeholder={t.searchPlaceholder}
              aria-label="Recherche"
            />
            <button onClick={() => submit()}>
              <Icon name="search" size={16} /> {t.searchBtn}
            </button>
          </div>

          <div className="hero-ctas hero-anim" style={{ '--i': 5 }}>
            <button
              className="btn btn-red"
              onClick={() => scrollToId('institutions')}
            >
              <Icon name="landmark" size={18} /> {t.cta1}
              <Icon name="arrow-right" size={16} />
            </button>
          </div>

          <div className="tags hero-anim" style={{ '--i': 6 }}>
            <span className="tags-label">{t.popular}</span>
            {tags.map((tag) => (
              <button
                key={tag}
                className="tag"
                onClick={() => {
                  setValue(tag)
                  submit(tag)
                }}
              >
                {tagLabels[tag]}
              </button>
            ))}
          </div>

          <p className="trust hero-anim" style={{ '--i': 7 }}>
            {t.trust}
          </p>
        </div>
      </div>

      {showStats && (
        <div className="stats">
          {visibleStats.map((metric, i) => (
            <Reveal className="stat" key={metric.key} delay={i * 90}>
              <i>
                <Icon name={metric.icon} size={22} />
              </i>
              <div>
                <b>
                  <Counter to={Number(statsData[metric.key])} />
                </b>
                <p>{metric.label[lang]}</p>
              </div>
            </Reveal>
          ))}
          <p className="stats-note">{t.statsNote}</p>
        </div>
      )}
    </section>
  )
}

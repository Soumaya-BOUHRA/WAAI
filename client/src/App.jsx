import { useEffect, useState } from 'react'
import './App.css'
import { UIProvider, useUI } from './ui'
import Header from './components/Header'
import Hero from './components/Hero'
import Pillars from './components/Pillars'
import Institutions from './components/Institutions'
import Verifier from './components/Verifier'
import Dossiers from './components/Dossiers'
import Lessons from './components/Lessons'
import Quiz from './components/Quiz'
import Droits from './components/Droits'
import Initiatives from './components/Initiatives'
import AppSection from './components/AppSection'
import Methodology from './components/Methodology'
import Newsletter from './components/Newsletter'
import Footer from './components/Footer'
import MobileNav from './components/MobileNav'
import Modal from './components/Modal'
import Toast from './components/Toast'
import Intro from './components/Intro'

function Shell() {
  const [lang, setLang] = useState('fr')
  const [query, setQuery] = useState('')
  const { notify } = useUI()

  useEffect(() => {
    const t = window.setTimeout(
      () =>
        notify(
          'Ahlan ! Bienvenue sur WAAI وعي — Essaie l’analyseur anti-fake news ci-dessous.',
        ),
      900,
    )
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const search = (term) => {
    setQuery(term)
    document.getElementById('dossiers')?.scrollIntoView({ behavior: 'smooth' })
    notify(`Recherche lancée pour “${term}” dans les dossiers WAAI.`)
  }

  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <main>
        <Hero lang={lang} onSearch={search} />
        <Pillars />
        <Institutions />
        <Verifier />
        <Dossiers query={query} />
        <Lessons lang={lang} />
        <section className="section" id="quiz">
          <div className="two quiz-droits">
            <Quiz />
            <Droits />
          </div>
        </section>
        <Initiatives />
        <AppSection />
        <Methodology />
        <Newsletter />
      </main>
      <Footer />
      <MobileNav />
      <Modal />
      <Toast />
    </>
  )
}

export default function App() {
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  })

  return (
    <UIProvider>
      {showIntro && <Intro onDone={() => setShowIntro(false)} />}
      <Shell />
    </UIProvider>
  )
}

import { useEffect, useState } from 'react'
import { scrollToId, useUI } from '../ui-hooks'
import { useLang } from '../i18n-hooks'
import Header from '../components/Header'
import Hero from '../components/Hero'
import Institutions from '../components/Institutions'
import Verifier from '../components/Verifier'
import Dossiers from '../components/Dossiers'
import Lessons from '../components/Lessons'
import Quiz from '../components/Quiz'
import Droits from '../components/Droits'
import Initiatives from '../components/Initiatives'
import AppSection from '../components/AppSection'
import Methodology from '../components/Methodology'
import Newsletter from '../components/Newsletter'
import Footer from '../components/Footer'
import MobileNav from '../components/MobileNav'
import Modal from '../components/Modal'

export default function HomeShell() {
  const { lang, setLang } = useLang()
  const { notify } = useUI()
  const [query, setQuery] = useState('')

  const handleSearch = (value) => {
    setQuery(value)
    window.setTimeout(() => scrollToId('dossiers'), 60)
  }

  useEffect(() => {
    const t = window.setTimeout(
      () =>
        notify(
          'Ahlan ! Bienvenue sur WAAI وعي — Essaie l’analyseur anti-fake news ci-dessous.',
        ),
      900,
    )
    return () => window.clearTimeout(t)
  }, [notify])

  return (
    <>
      <Header lang={lang} setLang={setLang} />
      <main>
        <Hero lang={lang} onSearch={handleSearch} />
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
    </>
  )
}

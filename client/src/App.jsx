import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import './App.css'
import './auth.css'
import './home.css'
import './community.css'
import './motion.css'
import './theme.css'
import { UIProvider } from './ui'
import { LanguageProvider } from './i18n'
import { useLang } from './i18n-hooks'
import { RouterProvider } from './router'
import { useLocation } from './router-hooks'
import { AuthProvider, ProtectedRoute } from './auth'
import { MotionProvider } from './motion'
import { motionDisabledByParam, prefersReducedMotion } from './motion-utils'
import { ThemeProvider } from './theme'
import Toast from './components/Toast'
import Intro from './components/Intro'
import { CommunityProvider } from './community/store'

const HomeShell = lazy(() => import('./pages/HomeShell'))
const HomePage = lazy(() => import('./pages/community/HomePage'))
const Explorer = lazy(() => import('./pages/Explorer'))
const InstitutionsPage = lazy(() => import('./pages/InstitutionsPage'))
const InstitutionDetailPage = lazy(
  () => import('./pages/InstitutionDetailPage'),
)
const AssistantPage = lazy(() => import('./pages/AssistantPage'))
const DiscoverPage = lazy(() => import('./pages/community/DiscoverPage'))
const CommunityPage = lazy(() => import('./pages/community/CommunityPage'))
const ChannelPage = lazy(() => import('./pages/community/ChannelPage'))
const CommunityProfilePage = lazy(
  () => import('./pages/community/ProfilePage'),
)
const SearchPage = lazy(() => import('./pages/community/SearchPage'))
const CommunitySettingsPage = lazy(
  () => import('./pages/community/SettingsPage'),
)
const AIAssistantPage = lazy(
  () => import('./pages/community/AIAssistantPage'),
)
const RegisterPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.RegisterPage,
  })),
)
const LoginPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.LoginPage,
  })),
)
const ForgotPasswordPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.ForgotPasswordPage,
  })),
)
const ResetPasswordPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.ResetPasswordPage,
  })),
)
const TermsPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.TermsPage,
  })),
)
const PrivacyPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.PrivacyPage,
  })),
)
const NotFoundPage = lazy(() =>
  import('./pages/AuthPages').then((module) => ({
    default: module.NotFoundPage,
  })),
)
const DashboardRoutes = lazy(() =>
  import('./pages/DashboardPages').then((module) => ({
    default: module.DashboardRoutes,
  })),
)
const ForumPage = lazy(() =>
  import('./pages/community/ForumPages').then((module) => ({
    default: module.ForumPage,
  })),
)
const DiscussionPage = lazy(() =>
  import('./pages/community/ForumPages').then((module) => ({
    default: module.DiscussionPage,
  })),
)
const LearningPage = lazy(() =>
  import('./pages/community/LearningPages').then((module) => ({
    default: module.LearningPage,
  })),
)
const CourseDetailPage = lazy(() =>
  import('./pages/community/LearningPages').then((module) => ({
    default: module.CourseDetailPage,
  })),
)
const NotificationsPage = lazy(() =>
  import('./pages/community/LibraryPages').then((module) => ({
    default: module.NotificationsPage,
  })),
)
const SavedPage = lazy(() =>
  import('./pages/community/LibraryPages').then((module) => ({
    default: module.SavedPage,
  })),
)
const MyCommunitiesPage = lazy(() =>
  import('./pages/community/LibraryPages').then((module) => ({
    default: module.MyCommunitiesPage,
  })),
)

function RouteFallback() {
  const { t } = useLang()
  return (
    <div className="route-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <p>{t('common.loading')}</p>
    </div>
  )
}

function PageFrame({ children }) {
  const { pathname } = useLocation()
  const routeKey =
    pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  const firstRender = useRef(true)

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return undefined
    }
    const frame = window.requestAnimationFrame(() => {
      const heading = document.querySelector('.page-view h1, main h1, h1')
      if (!heading) return
      if (!heading.hasAttribute('tabindex')) {
        heading.setAttribute('tabindex', '-1')
      }
      heading.focus({ preventScroll: true })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [routeKey])

  return (
    <div className="page-view" key={routeKey}>
      {children}
    </div>
  )
}

function Routes() {
  const { pathname: rawPathname } = useLocation()
  const pathname =
    rawPathname.length > 1 ? rawPathname.replace(/\/+$/, '') : rawPathname
  const segments = pathname.split('/').filter(Boolean)

  if (pathname === '/') return <HomePage />
  if (pathname === '/accueil') return <HomeShell />
  if (pathname === '/explorer') return <Explorer />
  if (pathname === '/institutions') return <InstitutionsPage />

  if (pathname.startsWith('/institutions/')) {
    const slug = segments[1] || ''
    return <InstitutionDetailPage slug={slug} />
  }

  if (pathname === '/assistant') {
    return (
      <ProtectedRoute>
        <AssistantPage />
      </ProtectedRoute>
    )
  }
  if (pathname === '/register') return <RegisterPage />
  if (pathname === '/connexion' || pathname === '/login') return <LoginPage />
  if (pathname === '/forgot-password') return <ForgotPasswordPage />
  if (pathname === '/terms') return <TermsPage />
  if (pathname === '/privacy') return <PrivacyPage />

  if (pathname.startsWith('/reset-password')) {
    const token = segments[1] || ''
    return <ResetPasswordPage token={token} />
  }

  if (pathname === '/communaute') return <HomePage />
  if (pathname === '/communaute/decouvrir') return <DiscoverPage />
  if (pathname === '/communaute/mes-communautes') return <MyCommunitiesPage />
  if (pathname === '/communaute/sauvegardes') return <SavedPage />
  if (pathname === '/communaute/notifications') return <NotificationsPage />
  if (pathname === '/communaute/forum') return <ForumPage />
  if (pathname.startsWith('/communaute/forum/')) {
    return <DiscussionPage id={segments[2] || ''} />
  }
  if (pathname === '/communaute/apprentissage') return <LearningPage />
  if (pathname.startsWith('/communaute/apprentissage/')) {
    return <CourseDetailPage slug={segments[2] || ''} />
  }
  if (pathname === '/communaute/recherche') return <SearchPage />
  if (pathname === '/communaute/profil') return <CommunityProfilePage />
  if (pathname === '/communaute/parametres') {
    return <CommunitySettingsPage />
  }
  if (pathname === '/communaute/assistant') return <AIAssistantPage />

  if (segments[0] === 'communaute' && segments[1] === 'c' && segments[2]) {
    if (segments[3]) {
      return (
        <ChannelPage slug={segments[2]} channelSlug={segments[3]} />
      )
    }
    return <CommunityPage slug={segments[2]} />
  }

  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    return (
      <ProtectedRoute>
        <DashboardRoutes pathname={pathname} />
      </ProtectedRoute>
    )
  }

  return <NotFoundPage />
}

export default function App() {
  const [showIntro, setShowIntro] = useState(
    () => !prefersReducedMotion() && !motionDisabledByParam(),
  )

  return (
    <ThemeProvider>
      <UIProvider>
        <LanguageProvider>
          <RouterProvider>
            <AuthProvider>
              <CommunityProvider>
                <MotionProvider active={!showIntro}>
                  {showIntro && <Intro onDone={() => setShowIntro(false)} />}
                  <PageFrame>
                    <Suspense fallback={<RouteFallback />}>
                      <Routes />
                    </Suspense>
                  </PageFrame>
                  <Toast />
                </MotionProvider>
              </CommunityProvider>
            </AuthProvider>
          </RouterProvider>
        </LanguageProvider>
      </UIProvider>
    </ThemeProvider>
  )
}

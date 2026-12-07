import { useEffect, useMemo, useState } from 'react'
import { Link } from '../router'
import { useLocation, useNavigate } from '../router-hooks'
import { LangSwitch } from '../i18n'
import { useLang } from '../i18n-hooks'
import { useAuth } from '../auth-hooks'
import { apiRequest } from '../api'
import { LOGO_URL } from '../data'
import Icon from '../components/Icon'
import GoogleSignInButton from '../components/GoogleSignInButton'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function isValidPassword(value) {
  return (
    typeof value === 'string' &&
    value.length >= 8 &&
    value.length <= 128 &&
    /[A-Za-z\p{L}]/u.test(value) &&
    /[0-9]/.test(value)
  )
}

function localizedError(error, t) {
  if (!error) return t('auth.errGeneric')
  if (error.status === 0) return t('auth.errNetwork')
  if (error.status === 401) return t('auth.errInvalidCredentials')
  if (error.status === 409) return t('auth.errEmailExists')
  if (error.status === 429) return t('auth.errTooMany')

  if (error.status === 400) {
    const detail = Array.isArray(error.details)
      ? error.details.find((item) => item?.message)?.message
      : error.details?.message
    return detail || error.message || t('auth.errGeneric')
  }

  if (error.status >= 500) {
    return error.message && error.message !== 'Erreur interne du serveur.'
      ? error.message
      : t('auth.errServer')
  }

  return error.message || t('auth.errGeneric')
}

function AuthLayout({ children }) {
  const { t, dir } = useLang()

  return (
    <div className="auth-page" dir={dir}>
      <aside className="auth-aside">
        <div className="auth-aside-pattern" aria-hidden="true" />
        <div className="auth-glow auth-glow-teal" aria-hidden="true" />
        <div className="auth-glow auth-glow-red" aria-hidden="true" />
        <div className="auth-aside-inner">
          <Link to="/accueil" className="auth-brand">
            <span className="auth-brand-img">
              <img src={LOGO_URL} alt="WAAI" />
            </span>
            <span className="auth-brand-txt">
              <strong>
                WA<i>A</i>I
              </strong>
              <small>{t('auth.brandTagline')}</small>
            </span>
          </Link>

          <h1>{t('auth.joinTitle')}</h1>
          <p className="auth-aside-desc">{t('auth.joinDesc')}</p>

          <ul className="auth-benefits">
            {[
              ['auth.benefit1', 'landmark'],
              ['auth.benefit2', 'search'],
              ['auth.benefit3', 'route'],
              ['auth.benefit4', 'bookmark'],
            ].map(([key, icon]) => (
              <li key={key}>
                <span className="auth-benefit-ic">
                  <Icon name={icon} size={17} />
                </span>
                {t(key)}
              </li>
            ))}
          </ul>

          <p className="auth-aside-slogan">اللقاح الفعّال هو وعي الناس</p>
        </div>
      </aside>

      <main className="auth-main">
        <div className="auth-topbar">
          <Link to="/accueil" className="auth-back">
            <Icon name="chevron-left" size={16} />
            {t('common.backHome')}
          </Link>
          <LangSwitch />
        </div>

        <div className="auth-mobile-brand">
          <img src={LOGO_URL} alt="WAAI" />
          <strong>
            WA<i>A</i>I
          </strong>
        </div>

        <div className="auth-card-wrap">{children}</div>

        <div className="auth-legal-links">
          <Link to="/terms">{t('auth.termsLink')}</Link>
          <span aria-hidden="true">•</span>
          <Link to="/privacy">{t('auth.privacyLink')}</Link>
        </div>
      </main>
    </div>
  )
}

function Field({ label, htmlFor, error, hint, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? (
        <small className="field-error" role="alert">
          {error}
        </small>
      ) : hint ? (
        <small className="field-hint">{hint}</small>
      ) : null}
    </div>
  )
}

function TextField({
  id,
  label,
  value,
  onChange,
  error,
  type = 'text',
  autoComplete,
  placeholder,
}) {
  return (
    <Field label={label} htmlFor={id} error={error}>
      <input
        id={id}
        className="input"
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
      />
    </Field>
  )
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  autoComplete,
}) {
  const { t } = useLang()
  const [visible, setVisible] = useState(false)

  return (
    <Field label={label} htmlFor={id} error={error} hint={hint}>
      <div className="input-wrap">
        <input
          id={id}
          className="input"
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
        />
        <button
          type="button"
          className="pw-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? t('auth.hidePassword') : t('auth.showPassword')}
          title={visible ? t('auth.hidePassword') : t('auth.showPassword')}
        >
          <Icon name={visible ? 'eye-off' : 'eye'} size={18} />
        </button>
      </div>
    </Field>
  )
}

function Alert({ type = 'error', children }) {
  return (
    <div className={`auth-alert ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon name={type === 'error' ? 'alert' : 'check'} size={18} />
      <span>{children}</span>
    </div>
  )
}

function AuthCardHead({ eyebrow, title, description }) {
  return (
    <div className="auth-card-head">
      <span className="auth-eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  )
}

function useRedirectIfAuthenticated() {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [isAuthenticated, navigate])
}

export function RegisterPage() {
  const { t, lang } = useLang()
  const navigate = useNavigate()
  const { register, loginWithGoogle } = useAuth()
  useRedirectIfAuthenticated()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirm: '',
  })
  const [acceptTerms, setAcceptTerms] = useState(false)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const set = (key) => (value) =>
    setForm((current) => ({ ...current, [key]: value }))

  const validate = () => {
    const next = {}

    if (form.firstName.trim().length < 2) next.firstName = t('auth.errRequired')
    if (form.lastName.trim().length < 2) next.lastName = t('auth.errRequired')
    if (!EMAIL_RE.test(form.email.trim())) next.email = t('auth.errEmail')
    if (!isValidPassword(form.password)) next.password = t('auth.errPassword')
    if (form.confirm !== form.password) {
      next.confirm = t('auth.errPasswordMatch')
    }
    if (!acceptTerms) next.acceptTerms = t('auth.errTerms')

    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    if (!validate()) return

    setSubmitting(true)
    try {
      await register({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        password: form.password,
        language: lang,
        acceptTerms: true,
      })
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormError(localizedError(error, t))
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogle = async (credential) => {
    setFormError('')
    setGoogleLoading(true)
    try {
      await loginWithGoogle(credential, lang)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormError(localizedError(error, t))
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <AuthCardHead
          eyebrow={t('auth.createAccount')}
          title={t('auth.registerTitle')}
          description={t('auth.registerDesc')}
        />

        <GoogleSignInButton
          onCredential={handleGoogle}
          disabled={submitting || googleLoading}
        />
        {googleLoading && (
          <p className="auth-inline-loading">
            <span className="spinner small" /> {t('common.loading')}
          </p>
        )}

        <div className="auth-divider">
          <span>{t('common.or')}</span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="field-row">
            <TextField
              id="firstName"
              label={t('auth.firstName')}
              value={form.firstName}
              onChange={set('firstName')}
              error={errors.firstName}
              autoComplete="given-name"
            />
            <TextField
              id="lastName"
              label={t('auth.lastName')}
              value={form.lastName}
              onChange={set('lastName')}
              error={errors.lastName}
              autoComplete="family-name"
            />
          </div>

          <TextField
            id="email"
            label={t('auth.email')}
            type="email"
            value={form.email}
            onChange={set('email')}
            error={errors.email}
            autoComplete="email"
            placeholder="nom@exemple.com"
          />

          <PasswordField
            id="password"
            label={t('auth.newPassword')}
            value={form.password}
            onChange={set('password')}
            error={errors.password}
            hint={t('auth.passwordHint')}
            autoComplete="new-password"
          />

          <PasswordField
            id="confirm"
            label={t('auth.confirmPassword')}
            value={form.confirm}
            onChange={set('confirm')}
            error={errors.confirm}
            autoComplete="new-password"
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(event) => setAcceptTerms(event.target.checked)}
            />
            <span>
              {t('auth.acceptTerms')}{' '}
              <Link to="/terms">{t('auth.termsLink')}</Link> {t('auth.and')}{' '}
              <Link to="/privacy">{t('auth.privacyLink')}</Link>
            </span>
          </label>
          {errors.acceptTerms && (
            <small className="field-error" role="alert">
              {errors.acceptTerms}
            </small>
          )}

          {formError && <Alert>{formError}</Alert>}

          <button
            type="submit"
            className="btn btn-red full auth-submit"
            disabled={submitting}
          >
            {submitting ? t('common.loading') : t('auth.submitRegister')}
          </button>
        </form>

        <p className="auth-switch">
          {t('auth.haveAccount')} <Link to="/login">{t('auth.signIn')}</Link>
        </p>
        <p className="auth-secure">
          <Icon name="lock" size={14} /> {t('auth.secureNote')}
        </p>
      </div>
    </AuthLayout>
  )
}

export function LoginPage() {
  const { t, lang } = useLang()
  const navigate = useNavigate()
  const { search } = useLocation()
  const { login, loginWithGoogle } = useAuth()
  useRedirectIfAuthenticated()

  const nextPath = useMemo(() => {
    const value = new URLSearchParams(search).get('next')
    if (!value) return '/dashboard'
    if (!value.startsWith('/') || value.startsWith('//')) return '/dashboard'
    if (value.startsWith('/login') || value.startsWith('/register')) {
      return '/dashboard'
    }
    return value
  }, [search])

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setFormError('')

    const next = {}
    if (!EMAIL_RE.test(email.trim())) next.email = t('auth.errEmail')
    if (!password) next.password = t('auth.errRequired')
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await login(email.trim(), password)
      navigate(nextPath, { replace: true })
    } catch (error) {
      setFormError(localizedError(error, t))
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogle = async (credential) => {
    setFormError('')
    setGoogleLoading(true)
    try {
      await loginWithGoogle(credential, lang)
      navigate(nextPath, { replace: true })
    } catch (error) {
      setFormError(localizedError(error, t))
    } finally {
      setGoogleLoading(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <AuthCardHead
          eyebrow={t('auth.signIn')}
          title={t('auth.loginTitle')}
          description={t('auth.loginDesc')}
        />

        <GoogleSignInButton
          onCredential={handleGoogle}
          disabled={submitting || googleLoading}
        />
        {googleLoading && (
          <p className="auth-inline-loading">
            <span className="spinner small" /> {t('common.loading')}
          </p>
        )}

        <div className="auth-divider">
          <span>{t('common.or')}</span>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <TextField
            id="login-email"
            label={t('auth.email')}
            type="email"
            value={email}
            onChange={setEmail}
            error={errors.email}
            autoComplete="email"
            placeholder="nom@exemple.com"
          />

          <PasswordField
            id="login-password"
            label={t('auth.currentPassword')}
            value={password}
            onChange={setPassword}
            error={errors.password}
            autoComplete="current-password"
          />

          <div className="auth-row-between">
            <Link to="/forgot-password" className="auth-link">
              {t('auth.forgot')}
            </Link>
          </div>

          {formError && <Alert>{formError}</Alert>}

          <button
            type="submit"
            className="btn btn-red full auth-submit"
            disabled={submitting}
          >
            {submitting ? t('common.loading') : t('auth.submitLogin')}
          </button>
        </form>

        <p className="auth-switch">
          {t('auth.noAccount')} <Link to="/register">{t('auth.createAccount')}</Link>
        </p>
        <p className="auth-secure">
          <Icon name="lock" size={14} /> {t('auth.secureNote')}
        </p>
      </div>
    </AuthLayout>
  )
}

export function ForgotPasswordPage() {
  const { t } = useLang()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setFormError('')
    setError('')

    if (!EMAIL_RE.test(email.trim())) {
      setError(t('auth.errEmail'))
      return
    }

    setSubmitting(true)
    try {
      const data = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email: email.trim() },
      })
      setResult(data)
    } catch (err) {
      setFormError(localizedError(err, t))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <AuthCardHead
          eyebrow={t('auth.forgot')}
          title={t('auth.forgotTitle')}
          description={t('auth.forgotDesc')}
        />

        {result ? (
          <div className="auth-stack">
            <Alert type="success">{result.message || t('auth.forgotSent')}</Alert>
            {result.devResetUrl && (
              <div className="dev-link">
                <b>{t('auth.devLink')}</b>
                <a href={result.devResetUrl}>{result.devResetUrl}</a>
              </div>
            )}
            <Link to="/login" className="btn btn-navy full">
              {t('auth.backLogin')}
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <TextField
              id="forgot-email"
              label={t('auth.email')}
              type="email"
              value={email}
              onChange={setEmail}
              error={error}
              autoComplete="email"
              placeholder="nom@exemple.com"
            />

            {formError && <Alert>{formError}</Alert>}

            <button
              type="submit"
              className="btn btn-red full auth-submit"
              disabled={submitting}
            >
              {submitting ? t('common.loading') : t('auth.submitForgot')}
            </button>

            <p className="auth-switch">
              <Link to="/login">{t('auth.backLogin')}</Link>
            </p>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}

export function ResetPasswordPage({ token }) {
  const { t } = useLang()
  const navigate = useNavigate()
  const { applySession } = useAuth()

  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting) return
    setFormError('')

    const next = {}
    if (!isValidPassword(password)) next.password = t('auth.errPassword')
    if (confirm !== password) next.confirm = t('auth.errPasswordMatch')
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      const data = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      })
      applySession(data)
      navigate('/dashboard', { replace: true })
    } catch (error) {
      setFormError(
        error?.status === 400 ? t('auth.errToken') : localizedError(error, t),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout>
      <div className="auth-card">
        <AuthCardHead
          eyebrow={t('auth.resetTitle')}
          title={t('auth.resetTitle')}
          description={t('auth.resetDesc')}
        />

        {!token ? (
          <div className="auth-stack">
            <Alert>{t('auth.resetInvalid')}</Alert>
            <Link to="/forgot-password" className="btn btn-navy full">
              {t('auth.submitForgot')}
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <PasswordField
              id="reset-password"
              label={t('auth.newPassword')}
              value={password}
              onChange={setPassword}
              error={errors.password}
              hint={t('auth.passwordHint')}
              autoComplete="new-password"
            />
            <PasswordField
              id="reset-confirm"
              label={t('auth.confirmPassword')}
              value={confirm}
              onChange={setConfirm}
              error={errors.confirm}
              autoComplete="new-password"
            />

            {formError && <Alert>{formError}</Alert>}

            <button
              type="submit"
              className="btn btn-red full auth-submit"
              disabled={submitting}
            >
              {submitting ? t('common.loading') : t('auth.submitReset')}
            </button>

            <p className="auth-switch">
              <Link to="/login">{t('auth.backLogin')}</Link>
            </p>
          </form>
        )}
      </div>
    </AuthLayout>
  )
}

function LegalPage({ kind }) {
  const { t } = useLang()
  const isTerms = kind === 'terms'

  return (
    <AuthLayout>
      <div className="auth-card legal-card">
        <span className="legal-banner">
          <Icon name="alert" size={18} />
          {t('auth.legalBanner')}
        </span>
        <h2>{t(isTerms ? 'auth.termsTitle' : 'auth.privacyTitle')}</h2>
        <p>{t(isTerms ? 'auth.termsBody' : 'auth.privacyBody')}</p>
        <Link to="/register" className="btn btn-navy full">
          {t('auth.backRegister')}
        </Link>
      </div>
    </AuthLayout>
  )
}

export function TermsPage() {
  return <LegalPage kind="terms" />
}

export function PrivacyPage() {
  return <LegalPage kind="privacy" />
}

export function NotFoundPage() {
  const { t } = useLang()

  return (
    <AuthLayout>
      <div className="auth-card notfound-card">
        <span className="auth-eyebrow">404</span>
        <h2>{t('notfound.title')}</h2>
        <p>{t('notfound.desc')}</p>
        <Link to="/accueil" className="btn btn-navy full">
          {t('common.backHome')}
        </Link>
      </div>
    </AuthLayout>
  )
}

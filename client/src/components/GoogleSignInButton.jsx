import { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api'
import { useLang } from '../i18n-hooks'
import Icon from './Icon'

let gisPromise = null

function loadGoogleScript() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('no-window'))
  }
  if (window.google?.accounts?.id) {
    return Promise.resolve()
  }
  if (gisPromise) {
    return gisPromise
  }

  gisPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src="https://accounts.google.com/gsi/client"]',
    )

    if (existing) {
      existing.addEventListener('load', () => resolve())
      existing.addEventListener('error', () => reject(new Error('gis-load')))
      return
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      gisPromise = null
      reject(new Error('gis-load'))
    }
    document.head.appendChild(script)
  })

  return gisPromise
}

export default function GoogleSignInButton({ onCredential, disabled = false }) {
  const { lang, t } = useLang()
  const [config, setConfig] = useState(null)
  const [status, setStatus] = useState('loading')
  const slotRef = useRef(null)
  const callbackRef = useRef(onCredential)

  useEffect(() => {
    callbackRef.current = onCredential
  }, [onCredential])

  useEffect(() => {
    let alive = true

    apiRequest('/auth/config')
      .then((data) => {
        if (!alive) return
        setConfig(data)
        if (!data?.googleEnabled) setStatus('unavailable')
      })
      .catch(() => {
        if (alive) setStatus('unavailable')
      })

    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    if (disabled || !config?.googleEnabled || !config.googleClientId) return undefined

    let alive = true

    loadGoogleScript()
      .then(() => {
        if (!alive || !slotRef.current) return

        window.google.accounts.id.initialize({
          client_id: config.googleClientId,
          callback: (response) => {
            if (response?.credential) {
              callbackRef.current?.(response.credential)
            }
          },
          ux_mode: 'popup',
          auto_select: false,
          cancel_on_tap_outside: true,
        })

        slotRef.current.innerHTML = ''
        window.google.accounts.id.renderButton(slotRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'pill',
          logo_alignment: 'left',
          locale: lang === 'ar' ? 'ar' : 'fr',
          width: 300,
        })
        setStatus('ready')
      })
      .catch(() => {
        if (alive) setStatus('error')
      })

    return () => {
      alive = false
    }
  }, [config, lang, disabled])

  if (status === 'unavailable') {
    return (
      <div className="google-note" role="note">
        <Icon name="info" size={16} />
        <span>{t('auth.googleUnavailable')}</span>
      </div>
    )
  }

  return (
    <div className={`google-signin ${disabled ? 'is-disabled' : ''}`}>
      <div ref={slotRef} className="google-slot" />
      {status === 'loading' && (
        <div className="google-fallback">
          <span className="spinner small" />
          {t('auth.googleLoading')}
        </div>
      )}
      {status === 'error' && (
        <div className="google-note">
          <Icon name="alert" size={16} />
          <span>{t('auth.googleError')}</span>
        </div>
      )}
    </div>
  )
}

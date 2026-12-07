import { useState } from 'react'
import { sendFeedback } from '../api'
import { useLang } from '../i18n-hooks'
import Icon from './Icon'

export default function FeedbackForm({ targetType = 'institution', targetSlug = '' }) {
  const { t } = useLang()
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (status === 'sending') return
    setError('')

    if (message.trim().length < 10) {
      setError(t('feedback.tooShort'))
      return
    }

    setStatus('sending')
    try {
      await sendFeedback({
        targetType,
        targetSlug,
        message: message.trim(),
        email: email.trim(),
      })
      setStatus('sent')
      setMessage('')
      setEmail('')
    } catch (err) {
      setStatus('idle')
      setError(err?.message || t('common.error'))
    }
  }

  if (status === 'sent') {
    return (
      <div className="feedback-sent" role="status">
        <Icon name="check" size={18} />
        <p>{t('feedback.sent')}</p>
      </div>
    )
  }

  return (
    <form className="feedback-form" onSubmit={submit}>
      <label htmlFor="feedback-message">{t('feedback.message')}</label>
      <textarea
        id="feedback-message"
        rows={4}
        maxLength={1000}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder={t('feedback.placeholder')}
        required
      />
      <div className="feedback-row">
        <label htmlFor="feedback-email">{t('feedback.email')}</label>
        <input
          id="feedback-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="ton@email.ma"
        />
      </div>
      <div className="feedback-foot">
        <small>{message.length} / 1000</small>
        <button type="submit" className="btn btn-red" disabled={status === 'sending'}>
          <Icon name="send" size={15} />
          {status === 'sending' ? t('common.loading') : t('feedback.submit')}
        </button>
      </div>
      {error ? (
        <p className="field-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  )
}

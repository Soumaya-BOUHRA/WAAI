import { useEffect, useRef, useState } from 'react'
import { Link } from '../../router'
import { askAssistant } from '../../api'
import { useAuth } from '../../auth-hooks'
import { useLang } from '../../i18n-hooks'
import { useUI } from '../../ui-hooks'
import { suggestedQuestions } from '../../community/data'
import { useCT } from '../../community/i18n'
import CommunityLayout from '../../components/community/CommunityLayout'
import { Badge, EmptyState, Skeleton } from '../../components/community/ui'
import Icon from '../../components/Icon'

function SourceChips({ lessons, institutions, lang }) {
  const ct = useCT()
  if (!lessons?.length && !institutions?.length) return null
  return (
    <div className="w-ai-sources">
      {lessons?.length ? (
        <div>
          <b><Icon name="book-open" size={13} /> {ct('Leçons utilisées', 'الدروس المستعملة')}</b>
          <div className="w-chips">
            {lessons.map((lesson) => (
              <Link key={lesson.slug} to={`/communaute/apprentissage/${lesson.slug}`} className="w-chip">
                {lesson.title?.[lang] || lesson.title?.fr}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
      {institutions?.length ? (
        <div>
          <b><Icon name="landmark" size={13} /> {ct('Institutions', 'المؤسسات')}</b>
          <div className="w-chips">
            {institutions.map((institution) => (
              <Link key={institution.slug} to={`/institutions/${institution.slug}`} className="w-chip">
                {institution.name?.[lang] || institution.name?.fr}
              </Link>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  )
}

export default function AIAssistantPage() {
  const ct = useCT()
  const { lang } = useLang()
  const { token, isAuthenticated } = useAuth()
  const { notify } = useUI()
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, status])

  const ask = async (text) => {
    const clean = (text || '').trim()
    if (clean.length < 3) {
      setError(ct('Écris une question un peu plus longue.', 'اكتب سؤالاً أطول قليلاً.'))
      return
    }
    if (!isAuthenticated) {
      notify(ct('Connecte-toi pour utiliser l’assistant.', 'سجّل الدخول لاستخدام المساعد.'))
      return
    }

    setError('')
    setStatus('loading')
    const userMessage = { id: `u-${Date.now()}`, role: 'user', content: clean }
    setMessages((current) => [...current, userMessage])
    setQuestion('')

    try {
      const data = await askAssistant({ question: clean, language: lang, token })
      setMessages((current) => [
        ...current,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          content: data?.answer || '',
          warnings: data?.warnings || [],
          lessons: data?.lessons || [],
          institutions: data?.institutions || [],
        },
      ])
      setStatus('idle')
    } catch (err) {
      setError(err?.message || ct('Erreur de l’assistant.', 'خطأ في المساعد.'))
      setStatus('idle')
    }
  }

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      notify(ct('Réponse copiée.', 'تم نسخ الإجابة.'))
    } catch {
      notify(ct('Copie impossible.', 'تعذر النسخ.'))
    }
  }

  const reset = () => {
    setMessages([])
    setError('')
    setStatus('idle')
  }

  const rightRail = (
    <>
      <section className="w-widget">
        <div className="w-widget-head">
          <h3><Icon name="lightbulb" size={16} /> {ct('Questions suggérées', 'أسئلة مقترحة')}</h3>
        </div>
        <ul className="w-suggested-list">
          {suggestedQuestions.map((item) => (
            <li key={item}>
              <button type="button" onClick={() => ask(item)}>{item}</button>
            </li>
          ))}
        </ul>
      </section>
      <section className="w-widget w-legal-widget">
        <p>
          <Icon name="info" size={13} /> {ct(
            'L’assistant s’appuie sur les leçons et institutions WAAI. Les sources affichées proviennent du backend ; WAAI ne fabrique pas de liens.',
            'يعتمد المساعد على دروس ومؤسسات وعي. المصادر المعروضة من الخادم؛ لا تنشئ وعي روابط وهمية.',
          )}
        </p>
      </section>
    </>
  )

  return (
    <CommunityLayout active="assistant" title={ct('Assistant IA', 'المساعد الذكي')} rightRail={rightRail}>
      <div className="w-ai-head">
        <span className="w-ai-orb large"><Icon name="sparkles" size={26} /></span>
        <div>
          <span className="w-eyebrow">{ct('ASSISTANT CITOYEN', 'المساعد المواطن')}</span>
          <h1>{ct('Pose ta question civique', 'اطرح سؤالك المدني')}</h1>
          <p>{ct('Droits, institutions, démarches : une réponse claire, sourcée quand c’est possible.', 'الحقوق والمؤسسات والإجراءات: إجابة واضحة ومصدر عندما يتوفر.')}</p>
        </div>
        {messages.length ? (
          <button type="button" className="w-btn w-btn-ghost" onClick={reset}>
            <Icon name="refresh" size={15} /> {ct('Nouvelle conversation', 'محادثة جديدة')}
          </button>
        ) : null}
      </div>

      {!isAuthenticated ? (
        <div className="w-ai-login">
          <Icon name="lock" size={18} />
          <p>{ct('L’assistant WAAI nécessite un compte pour protéger le service et limiter les abus.', 'يتطلب مساعد وعي حسابًا لحماية الخدمة والحد من الإساءة.')}</p>
          <Link to="/connexion" className="w-btn w-btn-primary">{ct('Se connecter', 'تسجيل الدخول')}</Link>
        </div>
      ) : null}

      <div className="w-ai-conversation">
        {messages.length === 0 && status === 'idle' ? (
          <EmptyState
            icon="sparkles"
            title={ct('Commence une conversation', 'ابدأ محادثة')}
            description={ct('Choisis une question suggérée ou écris la tienne.', 'اختر سؤالاً مقترحًا أو اكتب سؤالك.')}
          />
        ) : null}

        {messages.map((message) =>
          message.role === 'user' ? (
            <div key={message.id} className="w-ai-msg user">
              <div className="w-ai-bubble">{message.content}</div>
            </div>
          ) : (
            <div key={message.id} className="w-ai-msg assistant">
              <span className="w-ai-avatar"><Icon name="sparkles" size={16} /></span>
              <div className="w-ai-bubble">
                <p>{message.content}</p>
                {message.warnings?.length ? (
                  <ul className="w-ai-warnings">
                    {message.warnings.map((warning) => <li key={warning}><Icon name="alert" size={13} /> {warning}</li>)}
                  </ul>
                ) : null}
                <SourceChips lessons={message.lessons} institutions={message.institutions} lang={lang} />
                <div className="w-ai-actions">
                  <button type="button" onClick={() => copy(message.content)}><Icon name="copy" size={14} /> {ct('Copier', 'نسخ')}</button>
                  <button type="button" onClick={() => notify(ct('Merci pour ton retour !', 'شكرًا على ملاحظتك!'))}><Icon name="heart" size={14} /> {ct('Utile', 'مفيد')}</button>
                  <button type="button" onClick={() => notify(ct('Retour enregistré (aperçu).', 'تم تسجيل الملاحظة (معاينة).'))}><Icon name="message-square" size={14} /> {ct('Pas utile', 'غير مفيد')}</button>
                </div>
              </div>
            </div>
          ),
        )}

        {status === 'loading' ? (
          <div className="w-ai-msg assistant">
            <span className="w-ai-avatar"><Icon name="sparkles" size={16} /></span>
            <div className="w-ai-bubble">
              <div className="w-ai-typing"><i /><i /><i /></div>
              <Skeleton lines={2} />
            </div>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {error ? <p className="w-field-error" role="alert">{error}</p> : null}

      <form
        className="w-ai-composer"
        onSubmit={(event) => {
          event.preventDefault()
          ask(question)
        }}
      >
        <textarea
          rows={2}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              ask(question)
            }
          }}
          maxLength={1200}
          placeholder={ct('Écris ta question…', 'اكتب سؤالك…')}
          aria-label={ct('Question', 'سؤال')}
          disabled={!isAuthenticated || status === 'loading'}
        />
        <div className="w-ai-composer-foot">
          <span><Icon name="shield-check" size={13} /> {ct('Réponses sourcées quand disponibles', 'إجابات بمصادر عند توفرها')} · {question.length}/1200</span>
          <button type="submit" className="w-btn w-btn-primary" disabled={!isAuthenticated || status === 'loading' || !question.trim()}>
            <Icon name={status === 'loading' ? 'refresh' : 'send'} size={15} />
            {status === 'loading' ? ct('Analyse…', 'تحليل…') : ct('Envoyer', 'إرسال')}
          </button>
        </div>
      </form>

      <div className="w-ai-quick">
        {suggestedQuestions.slice(0, 3).map((item) => (
          <button key={item} type="button" onClick={() => ask(item)} disabled={!isAuthenticated}>
            {item}
          </button>
        ))}
        <Badge tone="info" icon="shield-check">{ct('Backend WAAI', 'خادم وعي')}</Badge>
      </div>
    </CommunityLayout>
  )
}

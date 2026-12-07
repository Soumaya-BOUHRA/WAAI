import { useEffect } from 'react'
import { scrollToId, useUI } from '../ui-hooks'
import Icon from './Icon'

export default function Modal() {
  const { modal, closeModal } = useUI()

  useEffect(() => {
    if (!modal) return
    const onKey = (e) => e.key === 'Escape' && closeModal()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [modal, closeModal])

  return (
    <div
      className={`modal ${modal ? 'show' : ''}`}
      onClick={(e) => e.target === e.currentTarget && closeModal()}
    >
      <div className="modal-box">
        <div className="modal-top">
          <h3>{modal?.title}</h3>
          <button className="modal-close" onClick={closeModal} aria-label="Fermer">
            <Icon name="x" size={18} />
          </button>
        </div>
        <p className="modal-ar">{modal?.ar}</p>
        <div className="modal-body">{modal?.body}</div>
        {modal?.hideCta ? null : (
          <button
            className="btn btn-red full modal-cta"
            onClick={() => {
              closeModal()
              scrollToId('quiz')
            }}
          >
            Tester ce que j’ai compris →
          </button>
        )}
      </div>
    </div>
  )
}

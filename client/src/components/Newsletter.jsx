import { useState } from 'react'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'

export default function Newsletter() {
  const { notify } = useUI()
  const [email, setEmail] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const v = email.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      notify('Entre un email valide, ex : ton@email.ma')
      return
    }
    notify(`Merci ! La Dose WAAI arrivera chaque vendredi sur ${v}.`)
    setEmail('')
  }

  return (
    <section className="section newsletter-section">
      <Reveal className="newsletter">
        <div>
          <h3>La Dose WAAI — كل جمعة، 5 دقائق</h3>
          <p>
            1 institution, 1 fact-check, 1 droit utile. Zéro spam, zéro
            propagande.
          </p>
        </div>
        <form onSubmit={submit}>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ton@email.ma"
          />
          <button className="btn btn-red">S’abonner</button>
        </form>
      </Reveal>
    </section>
  )
}

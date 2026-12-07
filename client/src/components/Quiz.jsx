import { useState } from 'react'
import { quizData } from '../data'
import { Reveal } from '../ui'
import { useUI } from '../ui-hooks'
import Icon from './Icon'

const letters = ['A', 'B', 'C', 'D']

export default function Quiz() {
  const { notify } = useUI()
  const [qi, setQi] = useState(0)
  const [score, setScore] = useState(0)
  const [picked, setPicked] = useState(null)
  const [finished, setFinished] = useState(false)

  const current = quizData[qi]
  const answered = picked !== null

  const answer = (i) => {
    if (answered) return
    setPicked(i)
    if (i === current.good) setScore((s) => s + 1)
  }

  const next = () => {
    if (qi + 1 >= quizData.length) {
      setFinished(true)
    } else {
      setQi((q) => q + 1)
      setPicked(null)
    }
  }

  const restart = () => {
    setQi(0)
    setScore(0)
    setPicked(null)
    setFinished(false)
  }

  const finalTitle =
    score >= 4
      ? `Citoyen Vigilant • ${score}/5`
      : score >= 3
        ? `Bon réflexe • ${score}/5`
        : `En apprentissage • ${score}/5`

  return (
    <Reveal className="quiz">
      <div className="kicker">05 • Esprit critique</div>
      <h2 className="quiz-title">
        Quiz WAAI <Icon name="brain" size={26} />
        <br />
        <span>Saurais-tu repérer une fausse info ?</span>
      </h2>

      {!finished ? (
        <>
          <div className="quiz-meta">
            <span>
              Question {qi + 1} / {quizData.length}
            </span>
            <span>
              Score : <b>{score}</b> <Icon name="star" size={14} />
            </span>
          </div>
          <div className="qprog">
            <i style={{ '--progress': (qi + 1) / quizData.length }} />
          </div>

          <h3 className="qtext">{current.q}</h3>
          <div className="qopts">
            {current.opts.map((o, i) => {
              let cls = ''
              if (answered && i === current.good) cls = 'good'
              else if (answered && i === picked) cls = 'bad'
              return (
                <button
                  key={o}
                  className={cls}
                  onClick={() => answer(i)}
                  disabled={answered}
                >
                  {letters[i]}. {o}
                </button>
              )
            })}
          </div>

          {answered ? (
            <p
              key={qi}
              className={`qfeedback ${picked === current.good ? 'is-good' : 'is-bad'}`}
            >
              <Icon
                name={picked === current.good ? 'check' : 'x'}
                size={15}
              />
              <span>{current.exp}</span>
            </p>
          ) : (
            <p className="qfeedback" aria-hidden="true">
              {'\u00A0'}
            </p>
          )}

          {answered && (
            <button className="btn btn-navy full" onClick={next}>
              {qi === quizData.length - 1
                ? 'Voir mon résultat'
                : 'Question suivante →'}
            </button>
          )}
        </>
      ) : (
        <div className="quiz-end">
          <div className="trophy">
            <Icon name="trophy" size={46} />
          </div>
          <h3>{finalTitle}</h3>
          <p>
            {score >= 4
              ? 'Excellent ! Tu sais repérer les pièges. Partage la méthode WAAI autour de toi.'
              : 'Continue le parcours WAAI 7 jours pour muscler ton esprit critique, 5 min par jour.'}
          </p>
          <div className="quiz-end-actions">
            <button className="btn btn-red" onClick={restart}>
              <Icon name="refresh" size={16} /> Refaire le quiz
            </button>
            <button
              className="btn btn-white"
              onClick={() =>
                notify('Badge Citoyen Vigilant ajouté à ton profil WAAI !')
              }
            >
              Recevoir mon badge
            </button>
          </div>
        </div>
      )}
    </Reveal>
  )
}

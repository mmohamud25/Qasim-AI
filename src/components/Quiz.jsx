import { useState } from 'react'
import styles from './Quiz.module.css'

const KEYS = ['A','B','C','D']

export default function Quiz({ topic, questions, onClose, onSaveProgress }) {
  const [idx, setIdx]           = useState(0)
  const [selected, setSelected] = useState(null)
  const [answered, setAnswered] = useState(false)
  const [score, setScore]       = useState(0)
  const [weak, setWeak]         = useState([])
  const [done, setDone]         = useState(false)

  function select(i) { if (!answered) setSelected(i) }

  function submit() {
    if (!answered) {
      if (selected === null) return
      const correct = selected === questions[idx].answer
      if (correct) setScore(s => s + 1)
      else setWeak(w => [...w, questions[idx].q.substring(0, 60) + '...'])
      setAnswered(true)
    } else {
      if (idx + 1 >= questions.length) { setDone(true); return }
      setIdx(i => i + 1)
      setSelected(null)
      setAnswered(false)
    }
  }

  function restart() {
    setIdx(0); setSelected(null); setAnswered(false); setScore(0); setWeak([]); setDone(false)
  }

  function saveProgress() {
    const pct = Math.round((score / questions.length) * 100)
    const key = `qasim_mem_progress_${topic.replace(/\s+/g,'_').toLowerCase()}`
    localStorage.setItem(key, JSON.stringify({ subject: topic, score: pct, weak_areas: weak, date: new Date().toLocaleDateString() }))
    onSaveProgress?.(`Progress saved — ${topic}: ${pct}%. ${weak.length ? `Weak areas: ${weak.slice(0,3).join('; ')}` : 'No weak areas — great job.'}`)
    onClose()
  }

  const pct = Math.round((score / questions.length) * 100)
  const q = questions[idx]

  return (
    <div className={styles.overlay}>
      <div className={styles.header}>
        <div>
          <div className={styles.topic}>{topic}</div>
          <div className={styles.scoreHdr}>Score: {score}/{answered ? idx + 1 : idx}</div>
        </div>
        <button className={styles.close} onClick={onClose}>✕</button>
      </div>
      <div className={styles.progress}><div className={styles.progressFill} style={{ width: `${done ? 100 : (idx / questions.length) * 100}%` }} /></div>

      {done ? (
        <div className={styles.done}>
          <div className={styles.doneTitle}>Quiz complete</div>
          <div className={styles.doneScore}>{pct}%</div>
          <div className={styles.doneLabel}>{score} of {questions.length} correct</div>
          {weak.length > 0 && (
            <div className={styles.weakBox}>
              <div className={styles.weakTitle}>Review these</div>
              {weak.map((w, i) => <div key={i} className={styles.weakItem}>{w}</div>)}
            </div>
          )}
          <div className={styles.doneBtns}>
            <button className={styles.saveBtn} onClick={saveProgress}>Save progress</button>
            <button className={styles.restartBtn} onClick={restart}>Retake</button>
          </div>
        </div>
      ) : (
        <>
          <div className={styles.body}>
            <div className={styles.inner}>
              <div className={styles.qNum}>Question {idx + 1} of {questions.length}</div>
              <div className={styles.question}>{q.q}</div>
              <div className={styles.options}>
                {q.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`${styles.opt} ${selected === i && !answered ? styles.selected : ''} ${answered && i === q.answer ? styles.correct : ''} ${answered && i === selected && selected !== q.answer ? styles.wrong : ''}`}
                    onClick={() => select(i)}
                  >
                    <div className={styles.optKey}>{KEYS[i]}</div>
                    <div className={styles.optText}>{opt}</div>
                  </div>
                ))}
              </div>
              {answered && <div className={styles.explanation}>{q.explanation}</div>}
            </div>
          </div>
          <div className={styles.footer}>
            <button className={styles.submitBtn} onClick={submit} disabled={!answered && selected === null}>
              {!answered ? 'Submit' : idx < questions.length - 1 ? 'Next question' : 'See results'}
            </button>
          </div>
        </>
      )}
    </div>
  )
}

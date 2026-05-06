import { useState } from 'react'
import styles from './Flashcards.module.css'

export default function Flashcards({ topic, cards, onClose }) {
  const [idx, setIdx]     = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState(0)
  const [done, setDone]   = useState(false)

  function answer(knew) {
    if (knew) setKnown(k => k + 1)
    if (idx + 1 >= cards.length) { setDone(true); return }
    setIdx(i => i + 1)
    setFlipped(false)
  }

  function restart() {
    setIdx(0); setKnown(0); setFlipped(false); setDone(false)
  }

  const pct = Math.round((known / cards.length) * 100)

  return (
    <div className={styles.overlay}>
      <div className={styles.header}>
        <div>
          <div className={styles.topic}>{topic}</div>
          <div className={styles.count}>{done ? 'Complete' : `Card ${idx + 1} of ${cards.length}`}</div>
        </div>
        <button className={styles.close} onClick={onClose}>✕</button>
      </div>
      <div className={styles.progress}><div className={styles.progressFill} style={{ width: `${done ? 100 : (idx / cards.length) * 100}%` }} /></div>

      {done ? (
        <div className={styles.done}>
          <div className={styles.doneTitle}>Deck complete</div>
          <div className={styles.scorePill}>{known}/{cards.length} — {pct}%</div>
          <div className={styles.doneSub}>{pct >= 80 ? 'Great work.' : pct >= 60 ? 'Good progress. Review the ones you missed.' : 'Keep going — consistency is key.'}</div>
          <button className={styles.restartBtn} onClick={restart}>Restart deck</button>
        </div>
      ) : (
        <>
          <div className={styles.body}>
            <div className={`${styles.card} ${flipped ? styles.flipped : ''}`} onClick={() => setFlipped(f => !f)}>
              <div className={styles.inner}>
                <div className={styles.front}>
                  <div className={styles.sideLabel}>Question</div>
                  <div className={styles.frontText}>{cards[idx]?.front}</div>
                  <div className={styles.hint}>Tap to reveal answer</div>
                </div>
                <div className={styles.back}>
                  <div className={styles.sideLabel}>Answer</div>
                  <div className={styles.backText}>{cards[idx]?.back}</div>
                </div>
              </div>
            </div>
          </div>
          <div className={styles.footer}>
            <button className={styles.reviewBtn} onClick={() => answer(false)}>Need review</button>
            <button className={styles.knowBtn} onClick={() => answer(true)}>Got it</button>
          </div>
        </>
      )}
    </div>
  )
}

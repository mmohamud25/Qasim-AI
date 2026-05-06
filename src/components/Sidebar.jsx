import styles from './Sidebar.module.css'

const PHASE1 = [
  { label: 'Web search', prompt: 'Search for latest cybersecurity news today' },
  { label: 'Memory', prompt: 'What do you remember about me?' },
  { label: 'File reader', prompt: null, action: 'file' },
  { label: 'Page reader', prompt: null, action: 'url' },
]

const PHASE2 = [
  { label: 'Study planner', prompt: 'Build me a 30-day Security+ study plan, 1 hour per day' },
  { label: 'Flashcards', prompt: 'Make me 10 flashcards on Security+ cryptography' },
  { label: 'Quiz', prompt: 'Quiz me on Security+ identity and access management — 5 questions' },
  { label: 'Explainer', prompt: 'Explain Zero Trust architecture at a beginner level' },
  { label: 'Progress', prompt: 'Show me my study progress' },
]

const COMING = [
  { label: 'Resume tailor' }, { label: 'Cover letter' }, { label: 'Job analyzer' }, { label: 'Mock interview' },
  { label: 'LinkedIn' }, { label: 'Bilingual writer' }, { label: 'Course builder' },
  { label: 'Morning brief' }, { label: 'Task breakdown' }, { label: 'Email drafter' },
]

export default function Sidebar({ onPrompt }) {
  return (
    <aside className={styles.sb}>
      <div className={styles.label}>Phase 1 — Core</div>
      {PHASE1.map(item => (
        <div key={item.label} className={styles.item} onClick={() => item.prompt && onPrompt(item.prompt)}>
          <div className={styles.dot} />{item.label}
        </div>
      ))}

      <div className={styles.label}>Phase 2 — Learning</div>
      {PHASE2.map(item => (
        <div key={item.label} className={styles.item} onClick={() => onPrompt(item.prompt)}>
          <div className={styles.dot} />{item.label}
        </div>
      ))}

      <div className={styles.label}>Coming Soon</div>
      {COMING.map(item => (
        <div key={item.label} className={`${styles.item} ${styles.dim}`}>
          <div className={styles.dot} />{item.label}<span className={styles.tag}>Soon</span>
        </div>
      ))}
    </aside>
  )
}

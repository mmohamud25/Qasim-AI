import { useState, useRef, useEffect } from 'react'
import { signOut } from '../lib/supabase'
import { runAgent } from '../lib/agent'
import { TOOLS, executeTool } from '../lib/tools'
import { SYSTEM } from '../lib/system'
import Sidebar from '../components/Sidebar'
import Messages from '../components/Messages'
import InputBar from '../components/InputBar'
import Flashcards from '../components/Flashcards'
import Quiz from '../components/Quiz'
import styles from './Chat.module.css'

const QUICK_PROMPTS = [
  { label: 'Security+ quiz', prompt: 'Quiz me on Security+ cryptography — 5 questions' },
  { label: 'Flashcards', prompt: 'Make me 10 flashcards on network security fundamentals' },
  { label: 'Study plan', prompt: 'Build me a 30-day Security+ study plan, 1 hour per day' },
  { label: 'Cyber news', prompt: 'What are the top cybersecurity stories today?' },
  { label: 'Explain concept', prompt: 'Explain Zero Trust like I am new to cybersecurity' },
]

export default function Chat({ session }) {
  const [messages, setMessages]     = useState([])
  const [history, setHistory]       = useState([])
  const [typing, setTyping]         = useState(null)
  const [loading, setLoading]       = useState(false)
  const [fcData, setFcData]         = useState(null)
  const [qzData, setQzData]         = useState(null)
  const msgsEndRef = useRef(null)

  const user = session?.user
  const displayName = user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Muzz'

  useEffect(() => {
    msgsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  async function sendMessage(text, file = null) {
    if (loading) return
    const userMsg = { role: 'user', content: text, file }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    let apiContent = file
      ? [{ type: 'document', source: { type: 'base64', media_type: file.type, data: file.data } }, { type: 'text', text: text || 'Analyze this.' }]
      : text

    const newHistory = [...history, { role: 'user', content: apiContent }]

    try {
      await runAgent({
        messages: newHistory,
        system: SYSTEM,
        tools: TOOLS,
        toolRunner: (name, input) => executeTool(name, input, {
          onFlashcards: (topic, cards) => setFcData({ topic, cards }),
          onQuiz: (topic, questions) => setQzData({ topic, questions }),
        }),
        onTyping: (label) => setTyping(label),
        onDone: ({ text, tools, messages: updatedMsgs }) => {
          setHistory(updatedMsgs)
          if (text) setMessages(prev => [...prev, { role: 'ai', content: text, tools }])
          setTyping(null)
          setLoading(false)
        }
      })
    } catch (e) {
      setMessages(prev => [...prev, { role: 'ai', content: `Error: ${e.message}` }])
      setTyping(null)
      setLoading(false)
    }
  }

  function clearChat() {
    setMessages([])
    setHistory([])
    setTyping(null)
  }

  return (
    <div className={styles.wrap}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoMark}>Q</div>
          <div>
            <div className={styles.logoName}>Qasim</div>
            <div className={styles.logoSub}>Personal AI Agent</div>
          </div>
        </div>
        <div className={styles.headerRight}>
          <div className={styles.status}>
            <div className={styles.statusDot} />
            <span>{displayName}</span>
          </div>
          <button className={styles.hBtn} onClick={clearChat} title="New chat">↺</button>
          <button className={styles.hBtn} onClick={signOut} title="Sign out" style={{fontSize:'12px'}}>↪</button>
        </div>
      </header>

      <div className={styles.body}>
        <Sidebar onPrompt={sendMessage} />

        <main className={styles.main}>
          {messages.length === 0 ? (
            <div className={styles.welcome}>
              <div className={styles.welcomeIcon}>Q</div>
              <h2 className={styles.welcomeTitle}>Nabad, {displayName}.</h2>
              <p className={styles.welcomeSub}>Web search, memory, files, flashcards, quizzes, study plans — all ready.</p>
              <div className={styles.chips}>
                {QUICK_PROMPTS.map(q => (
                  <button key={q.label} className={styles.chip} onClick={() => sendMessage(q.prompt)}>
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Messages messages={messages} typing={typing} ref={msgsEndRef} />
          )}

          <InputBar onSend={sendMessage} loading={loading} />
        </main>
      </div>

      {fcData && <Flashcards {...fcData} onClose={() => setFcData(null)} />}
      {qzData && <Quiz {...qzData} onClose={() => setQzData(null)} onSaveProgress={(msg) => setMessages(prev => [...prev, { role: 'ai', content: msg }])} />}
    </div>
  )
}

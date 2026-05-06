import { forwardRef } from 'react'
import styles from './Messages.module.css'

function renderMd(text) {
  let h = text
    .replace(/```([\s\S]*?)```/g, (_, c) => `<pre><code>${esc(c.trim())}</code></pre>`)
    .replace(/`([^`]+)`/g, (_, c) => `<code>${esc(c)}</code>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h3>$1</h3>')
    .replace(/^# (.+)$/gm, '<h3>$1</h3>')
    .replace(/^---$/gm, '<hr>')

  const lines = h.split('\n')
  const out = []; let inList = false
  for (const ln of lines) {
    if (/^[-*] (.+)/.test(ln)) { if (!inList) { out.push('<ul>'); inList = true } out.push(`<li>${ln.replace(/^[-*] /, '')}</li>`) }
    else if (/^\d+\. (.+)/.test(ln)) { if (!inList) { out.push('<ul>'); inList = true } out.push(`<li>${ln.replace(/^\d+\. /, '')}</li>`) }
    else { if (inList) { out.push('</ul>'); inList = false } out.push(ln) }
  }
  if (inList) out.push('</ul>')
  return out.join('\n').split('\n\n').map(b => b.startsWith('<') ? b : `<p>${b.replace(/\n/g, '<br>')}</p>`).join('')
}

function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') }

const Messages = forwardRef(function Messages({ messages, typing }, ref) {
  return (
    <div className={styles.msgs}>
      {messages.map((msg, i) => (
        <div key={i} className={`${styles.group} ${msg.role === 'user' ? styles.user : styles.ai}`}>
          <div className={styles.sender}>{msg.role === 'user' ? 'You' : 'Qasim'}</div>
          {msg.role === 'user' ? (
            <div className={styles.bubble}>{msg.content}</div>
          ) : (
            <div className={styles.bubble} dangerouslySetInnerHTML={{ __html: renderMd(msg.content) }} />
          )}
          {msg.tools?.length > 0 && (
            <div className={styles.tools}>
              {msg.tools.map(t => <span key={t} className={styles.badge}>{t}</span>)}
            </div>
          )}
        </div>
      ))}

      {typing && (
        <div className={`${styles.group} ${styles.ai}`}>
          <div className={styles.sender}>Qasim</div>
          <div className={styles.typingBubble}>
            <span className={styles.typingLabel}>{typing}</span>
            <div className={styles.dots}>
              <div className={styles.dot} />
              <div className={styles.dot} />
              <div className={styles.dot} />
            </div>
          </div>
        </div>
      )}

      <div ref={ref} />
    </div>
  )
})

export default Messages

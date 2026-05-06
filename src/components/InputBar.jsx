import { useState, useRef } from 'react'
import styles from './InputBar.module.css'

export default function InputBar({ onSend, loading }) {
  const [text, setText]     = useState('')
  const [url, setUrl]       = useState('')
  const [showUrl, setShowUrl] = useState(false)
  const [file, setFile]     = useState(null)
  const fileRef = useRef()
  const taRef   = useRef()

  function grow(el) {
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 110) + 'px'
  }

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() }
  }

  function handleFile(e) {
    const f = e.target.files[0]
    if (!f) return
    const reader = new FileReader()
    reader.onload = ev => setFile({ name: f.name, data: ev.target.result.split(',')[1], type: f.type || 'application/pdf' })
    reader.readAsDataURL(f)
  }

  function submit() {
    if (loading) return
    let msg = text.trim()
    if (url.trim()) { msg = msg ? `${msg}\n\nURL: ${url.trim()}` : `Read and summarize: ${url.trim()}`; setUrl(''); setShowUrl(false) }
    if (!msg && !file) return
    onSend(msg || 'Analyze this file.', file || null)
    setText(''); setFile(null)
    if (fileRef.current) fileRef.current.value = ''
    if (taRef.current) taRef.current.style.height = 'auto'
  }

  return (
    <div className={styles.wrap}>
      {file && (
        <div className={styles.filePill}>
          <span>📄</span><span>{file.name}</span>
          <span className={styles.removeFile} onClick={() => setFile(null)}>✕</span>
        </div>
      )}
      {showUrl && (
        <div className={styles.urlRow}>
          <input className={styles.urlInput} type="text" placeholder="Paste a URL to read and summarize..." value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => e.key === 'Enter' && submit()} autoFocus />
        </div>
      )}
      <div className={styles.extras}>
        <button className={styles.xBtn} onClick={() => fileRef.current?.click()}>📄 File</button>
        <button className={`${styles.xBtn} ${showUrl ? styles.on : ''}`} onClick={() => setShowUrl(v => !v)}>🔗 URL</button>
      </div>
      <div className={styles.inputRow}>
        <textarea
          ref={taRef} className={styles.input} rows={1}
          placeholder="Ask Qasim anything..."
          value={text} onChange={e => { setText(e.target.value); grow(e.target) }}
          onKeyDown={handleKey}
        />
        <button className={styles.sendBtn} onClick={submit} disabled={loading}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="#fff">
            <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
          </svg>
        </button>
      </div>
      <input ref={fileRef} type="file" accept=".pdf,.txt,.md,.csv" style={{ display:'none' }} onChange={handleFile} />
    </div>
  )
}

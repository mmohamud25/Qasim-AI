import { getToken } from './supabase'

const PROXY = import.meta.env.VITE_PROXY_URL

const TOOL_LABELS = {
  web_search:      'Web search',
  remember:        'Memory save',
  recall:          'Memory recall',
  list_memories:   'List memories',
  read_url:        'Reading URL',
  render_flashcards: 'Creating flashcards',
  render_quiz:     'Building quiz',
  save_progress:   'Saving progress',
  get_progress:    'Loading progress',
}

export async function callClaude(messages, system, tools, onTyping) {
  const token = await getToken()
  if (!token) throw new Error('Not authenticated')

  const res = await fetch(PROXY, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system,
      tools,
      messages,
    }),
  })

  const data = await res.json()
  if (!res.ok) throw new Error(data.error?.message || 'API error')
  return data
}

export async function runAgent({ messages, system, tools, toolRunner, onTyping, onDone }) {
  let msgs = [...messages]
  const usedTools = []
  let i = 0

  while (i++ < 10) {
    onTyping?.('Thinking...')
    const data = await callClaude(msgs, system, tools, onTyping)
    msgs.push({ role: 'assistant', content: data.content })

    if (data.stop_reason === 'end_turn') {
      const text = data.content.filter(b => b.type === 'text').map(b => b.text).join('')
      onDone?.({ text, tools: usedTools, messages: msgs })
      return
    }

    if (data.stop_reason === 'tool_use') {
      const uses = data.content.filter(b => b.type === 'tool_use')
      const results = []
      for (const tu of uses) {
        const label = TOOL_LABELS[tu.name] || tu.name
        onTyping?.(`${label}...`)
        if (!usedTools.includes(label)) usedTools.push(label)
        const result = await toolRunner(tu.name, tu.input)
        results.push({ type: 'tool_result', tool_use_id: tu.id, content: result })
      }
      msgs.push({ role: 'user', content: results })
      continue
    }
    break
  }
  onDone?.({ text: '', tools: usedTools, messages: msgs })
}

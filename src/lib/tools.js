// Tool definitions for Claude API
export const TOOLS = [
  {
    name: 'web_search',
    description: 'Search the internet for current news and real-time data. Always use for recent events.',
    input_schema: { type: 'object', properties: { query: { type: 'string', description: 'Short specific query — 2-6 words' } }, required: ['query'] }
  },
  {
    name: 'remember',
    description: 'Save information to persistent memory that survives across sessions.',
    input_schema: { type: 'object', properties: { key: { type: 'string' }, value: { type: 'string' } }, required: ['key', 'value'] }
  },
  {
    name: 'recall',
    description: 'Retrieve a saved memory by key.',
    input_schema: { type: 'object', properties: { key: { type: 'string' } }, required: ['key'] }
  },
  {
    name: 'list_memories',
    description: 'List all saved memory keys and values.',
    input_schema: { type: 'object', properties: {} }
  },
  {
    name: 'read_url',
    description: 'Fetch and read the full text of any webpage.',
    input_schema: { type: 'object', properties: { url: { type: 'string' } }, required: ['url'] }
  },
  {
    name: 'render_flashcards',
    description: 'Display an interactive flashcard deck.',
    input_schema: {
      type: 'object',
      properties: {
        topic: { type: 'string' },
        cards: { type: 'array', items: { type: 'object', properties: { front: { type: 'string' }, back: { type: 'string' } }, required: ['front', 'back'] } }
      },
      required: ['topic', 'cards']
    }
  },
  {
    name: 'render_quiz',
    description: 'Display an interactive quiz with multiple choice questions.',
    input_schema: {
      type: 'object',
      properties: {
        topic: { type: 'string' },
        questions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              q: { type: 'string' },
              options: { type: 'array', items: { type: 'string' } },
              answer: { type: 'integer' },
              explanation: { type: 'string' }
            },
            required: ['q', 'options', 'answer', 'explanation']
          }
        }
      },
      required: ['topic', 'questions']
    }
  },
  {
    name: 'save_progress',
    description: 'Save study progress for a subject.',
    input_schema: {
      type: 'object',
      properties: {
        subject: { type: 'string' },
        score: { type: 'number' },
        weak_areas: { type: 'array', items: { type: 'string' } },
        notes: { type: 'string' }
      },
      required: ['subject', 'score']
    }
  },
  {
    name: 'get_progress',
    description: 'Get all saved study progress records.',
    input_schema: { type: 'object', properties: {} }
  }
]

// Tool executor
export async function executeTool(name, input, callbacks = {}) {
  const { onFlashcards, onQuiz } = callbacks

  switch (name) {
    case 'web_search': {
      const q = encodeURIComponent(input.query)
      const tk = localStorage.getItem('qasim_tavily_key')
      if (tk) {
        try {
          const r = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: tk, query: input.query, max_results: 5 })
          })
          const d = await r.json()
          if (d.results) return d.results.map(x => `[${x.title}]\n${x.url}\n${x.content}`).join('\n\n')
        } catch (e) {}
      }
      try {
        const r = await fetch(`https://s.jina.ai/${q}`, { headers: { Accept: 'text/plain' } })
        return (await r.text()).substring(0, 6000)
      } catch (e) {
        return `Search failed: ${e.message}`
      }
    }

    case 'remember':
      localStorage.setItem(`qasim_mem_${input.key}`, input.value)
      return `Saved: "${input.key}"`

    case 'recall': {
      const v = localStorage.getItem(`qasim_mem_${input.key}`)
      return v ? `"${input.key}": ${v}` : `No memory for "${input.key}".`
    }

    case 'list_memories': {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('qasim_mem_'))
      return keys.length
        ? keys.map(k => `${k.replace('qasim_mem_', '')}: ${localStorage.getItem(k)}`).join('\n')
        : 'No memories yet.'
    }

    case 'read_url': {
      try {
        const r = await fetch(`https://r.jina.ai/${input.url}`)
        return (await r.text()).substring(0, 6000)
      } catch (e) {
        return `Could not read URL: ${e.message}`
      }
    }

    case 'render_flashcards':
      onFlashcards?.(input.topic, input.cards)
      return `Showing ${input.cards.length} flashcards on "${input.topic}".`

    case 'render_quiz':
      onQuiz?.(input.topic, input.questions)
      return `Showing ${input.questions.length}-question quiz on "${input.topic}".`

    case 'save_progress': {
      const key = `qasim_mem_progress_${input.subject.replace(/\s+/g, '_').toLowerCase()}`
      localStorage.setItem(key, JSON.stringify({
        subject: input.subject, score: input.score,
        weak_areas: input.weak_areas || [], notes: input.notes || '',
        date: new Date().toLocaleDateString()
      }))
      return `Progress saved for "${input.subject}": ${input.score}%`
    }

    case 'get_progress': {
      const keys = Object.keys(localStorage).filter(k => k.startsWith('qasim_mem_progress_'))
      if (!keys.length) return 'No progress records saved yet. Take a quiz to start tracking.'
      return keys.map(k => {
        try {
          const d = JSON.parse(localStorage.getItem(k))
          return `${d.subject}: ${d.score}% (${d.date})${d.weak_areas?.length ? ` — Weak: ${d.weak_areas.join(', ')}` : ''}`
        } catch { return localStorage.getItem(k) }
      }).join('\n')
    }

    default:
      return `Unknown tool: ${name}`
  }
}

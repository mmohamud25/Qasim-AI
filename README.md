# Qasim — Personal AI Agent

React + Vite app hosted on GitHub Pages.

## Setup

1. Clone the repo
2. Copy `.env.example` to `.env` and fill in your values
3. `npm install`
4. `npm run dev` — runs locally
5. `npm run build` — builds for production
6. `npm run deploy` — builds and pushes to GitHub Pages

## Environment Variables

| Variable | Description |
|---|---|
| VITE_SUPABASE_URL | Your Supabase project URL |
| VITE_SUPABASE_ANON_KEY | Supabase anon public key |
| VITE_PROXY_URL | Supabase Edge Function URL for Claude proxy |

## Project Structure

```
src/
  components/    # Reusable UI components
  pages/         # Login, Chat
  lib/           # Supabase, agent loop, tools, system prompt
  index.css      # Global CSS variables
  main.jsx       # Entry point
  App.jsx        # Router
```

## Phases

- Phase 1 — Core (web search, memory, file reader, URL reader)
- Phase 2 — Learning (flashcards, quiz, study planner, explainer, progress)
- Phase 3 — Career (resume tailor, cover letter, job analyzer, mock interview)
- Phase 4 — Content (LinkedIn, bilingual writer, Supabase poster, course builder)
- Phase 5 — Productivity (morning brief, task breakdown, email drafter)

# AI Jira Board

Turn a one-line product idea into a full backlog. Type "a meal-planning app" on the
landing page and the app streams 6–7 ready-to-plan user stories (happy path,
validation, failure handling, a11y, analytics, edge cases) straight onto a Kanban
board — all generated server-side, either by an LLM via OpenRouter or by a built-in
deterministic template generator.

## What it does

- **Landing page (`/`)** — one textarea, a generate button (`⌘ + ↵` also works),
  example chips, and a live progress panel while a run is in flight. When a run
  finishes cleanly with at least one story it navigates to the board.
- **Board page (`/board`)** — a three-column Kanban (Todo / Doing / Done) with
  drag-and-drop, keyboard-accessible move arrows, a detail dialog, a debounced
  search that filters titles/descriptions/labels, a flat list view, and a history
  of past ideas with "Run again".
- **Optimistic moves** — moving a card updates the UI instantly, persists in the
  background, and rolls back with a toast if the API rejects it.
- **Streaming** — tokens, per-story titles, and a progress bar (count/7, capped at
  95% while streaming) tick in live; every column is isolated in its own error
  boundary so one bad card can't take down the board.

## How to run it

```bash
npm install
npm run dev          # Vite dev server on :5173, proxies /api to :8789
npm run dev:server   # API server on :8789 (Node, no build step)

npm run build        # production bundle -> dist/
npm run lint         # oxlint
```

Without an `OPEN_ROUTER_API_KEY` the server falls back to the built-in template
generator, so the whole app runs with zero external dependencies.

## 🚀 Deployment

Deploy to GitHub and Vercel with secure secret management.

1. **Create `.env.local`** from `.env.example` and add your `OPEN_ROUTER_API_KEY`
2. **Push to GitHub** — see [DEPLOYMENT.md](./DEPLOYMENT.md)
3. **Deploy to Vercel** — add environment variables in Vercel dashboard
4. See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for detailed step-by-step instructions

### Quick Start
```bash
# Local setup
cp .env.example .env.local
# Edit .env.local with your OpenRouter API key
npm install && npm run dev
```

⚠️ **Never commit `.env` or `.env.local` files** — they're in `.gitignore`

## Streaming protocol

`POST /api/stories` with `{ "idea": "..." }` (or `GET /api/stories?idea=...`)
returns a stream of newline-delimited JSON. Each line is one record:

```jsonc
{"type":"meta","generator":"templates"}                       // or "openrouter" + model
{"type":"token","storyId":"...","field":"story","token":"As "} // raw LLM/template delta
{"type":"story","story":{"id":"...","title":"...","description":"...","points":3}}
{"type":"done","count":7}
{"type":"error","error":"message"}                            // on failure
```

The client (`src/api/streamStories.js`) reassembles records across arbitrary chunk
boundaries: it splits on `\n` and keeps a trailing partial line in a buffer so
`JSON.parse` only ever sees whole records. `src/features/generate/useStoryStream.js`
turns the records into live state (token feed, titles, count, status).

## Folder structure

```
api/                        Vercel serverless entry points (thin wrappers)
  stories.js                POST/GET streaming generation
  board/move.js             validate + replay an optimistic move
  health.js                 generator + uptime info
server/                     shared server logic (also runs locally)
  stories-core.js           request handlers, saveMove, health
  protocol.js               NDJSON stream writer + story shaping
  templates.js              deterministic built-in generator
  openrouter.js             OpenRouter streaming client (model fallback)
src/
  pages/                    Landing, BoardPage, NotFound
  layouts/BoardLayout.jsx   shared AppHeader + <Outlet/>
  features/board/           Board, Column, StoryCard, reducer, optimistic useBoard
  features/generate/        useStoryStream, GenerationProgress
  state/StoryboardProvider.jsx  board context + stream context split
  api/                      fetch wrapper, stream parser, saveMove
  components/               AppHeader, StreamBanner, StoryDialog, ErrorBoundary,
                            EmptyState, ThemeToggle, ui/* (shadcn)
  hooks/                    useDebounce, useLocalStorage, useToggle
```

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `OPEN_ROUTER_API_KEY` | server / Vercel | Enables the OpenRouter generator; unset → built-in templates |
| `MOVE_FAILURE_RATE` | server / Vercel | `0..1`; randomly rejects that fraction of moves to demo the optimistic rollback |
| `SITE_URL` | server / Vercel | Referer header sent to OpenRouter |
| `VITE_API_URL` | Vite client | Optional API base URL override (defaults to same origin) |

## What I'd do next

- **Real persistence** — right now the board lives in `localStorage` and moves are
  replayed through a stateless endpoint; wire up a proper database (Postgres +
  Prisma) with per-user boards.
- **Auth** — OpenRouter keys are server-side today, but a real product needs login
  and per-user history so the board isn't tied to one browser.
- **Rich story editing** — accept/edit/reject cards in the detail dialog, adjust
  estimates, and let "done" feed a burndown.
- **Sprint planning** — drag stories into a sprint, sum the points, and export an
  issue/CSV handoff for Jira or Linear.
- **Better streaming UX** — show per-story cards as they materialize on the board
  instead of only the token feed, and surface mid-run model failures with retry.
- **Testing** — the error-boundary "boom" card test is currently a manual demo; add
  a unit test for the reducer and a component test for the boundary.
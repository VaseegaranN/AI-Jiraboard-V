import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles, SquareKanban } from 'lucide-react'
import { useBoardState, useStream } from '@/state/StoryboardProvider.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { ThemeToggle } from '@/components/ThemeToggle.jsx'
import { GenerationProgress } from '@/features/generate/GenerationProgress.jsx'
import { cn } from '@/lib/utils'

const MAX_CHARS = 1000

const EXAMPLES = [
  'A meal-planning app that turns your pantry into a weekly menu',
  'A habit tracker with streaks, reminders and gentle nudges',
  'An AI resume reviewer that flags gaps and suggests rewrites',
  'A team standup bot that summarises updates into a daily digest',
]

export function Landing() {
  const { total } = useBoardState()
  const { generate, status, count } = useStream()
  const navigate = useNavigate()
  const textareaRef = useRef(null)

  const [idea, setIdea] = useState('')

  const streaming = status === 'streaming'
  const trimmed = idea.trim()

  // Only auto-navigate for a run started while this page was mounted. Without
  // this, arriving at "/" with a leftover "done" status would instantly bounce
  // you back to /board.
  const ranHere = useRef(false)

  // "When the run finishes cleanly with at least one story, navigate to /board
  // after about a second."
  useEffect(() => {
    if (!ranHere.current) return
    if (status !== 'done' || count < 1) return
    const timer = setTimeout(() => navigate('/board'), 1000)
    return () => clearTimeout(timer)
  }, [status, count, navigate])

  const handleGenerate = () => {
    if (!trimmed || streaming) return
    ranHere.current = true
    generate(trimmed)
  }

  const handleKeyDown = (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      handleGenerate()
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <nav className="flex items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <SquareKanban className="size-5 text-primary" aria-hidden />
          <span className="text-sm font-semibold tracking-wide">Storyboard</span>
        </Link>
        <div className="flex items-center gap-1">
          {total > 0 && (
            <Button variant="ghost" size="sm" asChild>
              <Link to="/board">
                Open board
                <span className="ml-1 text-muted-foreground">({total})</span>
              </Link>
            </Button>
          )}
          <ThemeToggle />
        </div>
      </nav>

      <main className="flex flex-1 items-center px-4 py-10">
        <div className="mx-auto w-full max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="size-3.5 text-primary" aria-hidden />
            AI story generation
          </span>

          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
            Describe a feature.{' '}
            <span className="text-gradient">Watch it become a backlog.</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
            Type a product idea and get a ready-to-plan set of user stories —
            happy path, validation, failures, analytics — in under a minute.
          </p>

          <Card className="mx-auto mt-8 max-w-xl gap-0 p-3 text-left shadow-md">
            <Textarea
              ref={textareaRef}
              rows={4}
              autoFocus
              maxLength={MAX_CHARS}
              value={idea}
              onChange={(event) => setIdea(event.target.value)}
              onKeyDown={handleKeyDown}
              disabled={streaming}
              placeholder="e.g. A weather app that plans the week around your commute…"
              aria-label="Product idea"
              className="resize-none border-0 bg-transparent p-2 shadow-none focus-visible:ring-0"
            />
            <div className="flex items-center justify-between gap-3 px-2 pt-2">
              <span className="text-xs tabular-nums text-muted-foreground" aria-live="polite">
                {idea.length} / {MAX_CHARS}
              </span>
              <div className="flex items-center gap-2">
                <kbd
                  className="hidden rounded border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block"
                  title="Submit"
                >
                  ⌘ + ↵
                </kbd>
                <Button onClick={handleGenerate} disabled={streaming || !trimmed}>
                  {streaming ? 'Generating…' : 'Generate'}
                  {!streaming && <ArrowRight />}
                </Button>
              </div>
            </div>
          </Card>

          {status === 'idle' ? (
            <div className="mx-auto mt-6 flex max-w-xl flex-wrap items-center justify-center gap-2">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  type="button"
                  className={cn(
                    'rounded-full border border-dashed px-3 py-1.5 text-sm text-muted-foreground',
                    'transition-colors hover:border-primary hover:text-foreground',
                  )}
                  onClick={() => {
                    setIdea(example)
                    textareaRef.current?.focus()
                  }}
                >
                  {example}
                </button>
              ))}
            </div>
          ) : (
            <GenerationProgress />
          )}
        </div>
      </main>
    </div>
  )
}

export default Landing

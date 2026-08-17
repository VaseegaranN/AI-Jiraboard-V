import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Check, CheckCircle2, Loader2, Square } from 'lucide-react'
import { useStream } from '@/state/StoryboardProvider.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Progress } from '@/components/ui/progress.jsx'

// How many stories the generator is asked to aim for; the progress bar is
// derived from this so it can show a ceiling instead of just an indeterminate
// spinner.
const MAX_STORIES = 7
const STREAMING_CEILING = 95
const FEED_TAIL = 1200

// Live progress for a running (or just-finished) generation: status, per-story
// tick list, the capped progress bar and the raw token feed. Reads only the
// stream context so a token arriving never re-renders the board.
export function GenerationProgress() {
  const { status, statusMessage, count, titles, text, stop, clear } = useStream()

  const streaming = status === 'streaming'
  const done = status === 'done'
  const failed = status === 'error'

  const percent = done
    ? 100
    : Math.min(STREAMING_CEILING, Math.round((count / MAX_STORIES) * 100))
  const tail = text.slice(-FEED_TAIL)

  const feedRef = useRef(null)
  useEffect(() => {
    const feed = feedRef.current
    if (feed) feed.scrollTop = feed.scrollHeight
  }, [tail])

  return (
    <div className="mx-auto mt-6 w-full max-w-xl text-left" data-testid="generation-progress">
      <div className="flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm" aria-live="polite">
          {failed ? (
            <AlertCircle className="size-4 shrink-0 text-destructive" aria-hidden />
          ) : done ? (
            <CheckCircle2 className="size-4 shrink-0 text-emerald-500" aria-hidden />
          ) : (
            <Loader2 className="size-4 shrink-0 animate-spin text-primary" aria-hidden />
          )}
          <span className="truncate">{statusMessage}</span>
        </p>
        <Badge variant="secondary" className="shrink-0">
          {count} / {MAX_STORIES} stories
        </Badge>
      </div>

      <Progress value={percent} className="mt-3" aria-label="Generation progress" />

      {titles.length > 0 && (
        <ul className="mt-4 space-y-1.5">
          {titles.map((title) => (
            <li key={title} className="flex items-center gap-2 text-sm">
              <Check className="size-4 shrink-0 text-emerald-500" aria-hidden />
              <span className="truncate">{title}</span>
            </li>
          ))}
        </ul>
      )}

      {tail && (
        <pre
          ref={feedRef}
          className="mt-4 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-md border bg-muted/40 p-3 font-mono text-xs text-muted-foreground"
        >
          {tail}
          {streaming && (
            <span className="caret-blink text-foreground" aria-hidden>
              ▌
            </span>
          )}
        </pre>
      )}

      <div className="mt-4 flex items-center justify-end gap-2">
        {streaming && (
          <Button variant="outline" onClick={stop}>
            <Square /> Stop
          </Button>
        )}
        {done && (
          <>
            <Button variant="ghost" onClick={clear}>
              Start over
            </Button>
            <Button asChild>
              <Link to="/board">Open the board</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

export default GenerationProgress

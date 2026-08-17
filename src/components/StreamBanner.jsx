import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useStream } from '@/state/StoryboardProvider.jsx'
import { Badge } from '@/components/ui/badge.jsx'

// The ONLY component on the board page that subscribes to useStream. Because
// the stream context changes on every token, keeping it here means an arriving
// token re-renders just this banner, never the Kanban below.
export function StreamBanner() {
  const { status, statusMessage, count } = useStream()

  if (status === 'idle') return null

  const isStreaming = status === 'streaming'
  const isError = status === 'error'

  return (
    <div
      className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs"
      role="status"
      aria-live="polite"
    >
      {isError ? (
        <AlertCircle className="size-3.5 shrink-0 text-destructive" aria-hidden />
      ) : isStreaming ? (
        <Loader2 className="size-3.5 shrink-0 animate-spin text-primary" aria-hidden />
      ) : (
        <CheckCircle2 className="size-3.5 shrink-0 text-emerald-500" aria-hidden />
      )}
      <span className="truncate text-muted-foreground">{statusMessage}</span>
      {count > 0 && (
        <Badge variant="secondary" className="shrink-0">
          {count} stories
        </Badge>
      )}
    </div>
  )
}

export default StreamBanner

import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { ChevronLeft, ChevronRight, GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'

const TYPE_CLASSES = {
  Bug: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-300',
  Chore: 'bg-slate-200 text-slate-600 dark:bg-purple-500/20 dark:text-purple-300',
  Task: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
  Story: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
}

const typeClass = (type) => TYPE_CLASSES[type] ?? 'bg-muted text-muted-foreground'

// A single story card on the Kanban. Draggable by its handle only — the body
// stays a plain click target so a click never becomes a drag. Left/right arrows
// remain for keyboard users; they share the same optimistic move as drag & drop.
export function StoryCard({
  story,
  from,
  onOpen,
  canMoveLeft = false,
  onMoveLeft,
  canMoveRight = false,
  onMoveRight,
  className,
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: story.id,
    data: { from, story },
  })

  const { title, description, type, tags = [], points } = story
  const numericPoints = Number(points)

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        'rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md',
        isDragging && 'z-10 opacity-60',
        className,
      )}
    >
      <div className="flex items-start gap-2">
        <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        </button>
        <button
          type="button"
          aria-label="Drag to move"
          className="cursor-grab touch-none rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground active:cursor-grabbing"
          {...listeners}
          {...attributes}
        >
          <GripVertical className="size-4" aria-hidden />
        </button>
      </div>

      {description && (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{description}</p>
      )}

      {(type || tags.length > 0) && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {type && (
            <span className={cn('rounded px-1.5 py-0.5 text-[11px] font-medium', typeClass(type))}>
              {type}
            </span>
          )}
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <footer className="mt-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onMoveLeft}
            disabled={!canMoveLeft}
            aria-label="Move card left"
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronLeft className="size-3.5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={onMoveRight}
            disabled={!canMoveRight}
            aria-label="Move card right"
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
          >
            <ChevronRight className="size-3.5" aria-hidden />
          </button>
        </div>
        {Number.isFinite(numericPoints) && (
          <span className="text-xs tabular-nums text-muted-foreground">{numericPoints} pts</span>
        )}
      </footer>
    </article>
  )
}

export default StoryCard

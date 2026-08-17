import { useDroppable } from '@dnd-kit/core'
import { COLUMNS } from './boardReducer.js'
import { useBoardContext } from './boardContext.js'
import { StoryCard } from './StoryCard.jsx'
import { EmptyState } from '@/components/EmptyState.jsx'
import { cn } from '@/lib/utils'

// One Kanban lane. Droppable (id = column id), with an accent dot, title,
// live count and its list of StoryCards. Renders nothing but the column itself
// so the board page can isolate each lane in its own error boundary.
export const Column = ({ id }) => {
  const { board, onOpenStory, onMove } = useBoardContext()
  const { setNodeRef, isOver } = useDroppable({ id })

  const meta = COLUMNS.find((column) => column.id === id)
  const index = COLUMNS.findIndex((column) => column.id === id)
  const previous = COLUMNS[index - 1]
  const next = COLUMNS[index + 1]

  const stories = board[id]

  return (
    <section
      ref={setNodeRef}
      className={cn(
        'flex min-h-40 flex-col rounded-xl border bg-muted/30 p-3 transition-colors',
        isOver && 'border-blue-500/60 bg-blue-50 dark:bg-blue-500/10',
      )}
    >
      <header className="mb-3 flex items-center gap-2">
        <span className="size-2.5 rounded-full" style={{ background: meta.accent }} aria-hidden />
        <h2 className="text-xs font-semibold uppercase tracking-wide text-foreground">
          {meta.title}
        </h2>
        <span className="ml-auto rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
          {stories.length}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3">
        {stories.length === 0 ? (
          <EmptyState
            title="No cards yet"
            description="Cards dropped here will show up in this column."
          />
        ) : (
          stories.map((story) => (
            <StoryCard
              key={story.id}
              story={story}
              from={id}
              onOpen={() => onOpenStory && onOpenStory(story)}
              canMoveLeft={Boolean(previous)}
              onMoveLeft={() => previous && onMove && onMove(story.id, previous.id)}
              canMoveRight={Boolean(next)}
              onMoveRight={() => next && onMove && onMove(story.id, next.id)}
            />
          ))
        )}
      </div>
    </section>
  )
}

export default Column

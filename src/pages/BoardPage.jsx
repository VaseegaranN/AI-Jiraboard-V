import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { History, LayoutGrid, Lightbulb, List, Search, Trash2, X } from 'lucide-react'
import { useBoardState } from '@/state/StoryboardProvider.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Card } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs.jsx'
import { Board } from '@/features/board/Board.jsx'
import { StoryDialog } from '@/components/StoryDialog.jsx'
import { StreamBanner } from '@/components/StreamBanner.jsx'
import { EmptyState } from '@/components/EmptyState.jsx'
import { ErrorBoundary } from '@/components/ErrorBoundary.jsx'
import { COLUMNS, columnOf } from '@/features/board/boardReducer.js'
import { useDebounce } from '@/hooks/useDebounce.js'

const columnTitle = (id) => COLUMNS.find((column) => column.id === id)?.title ?? id

const formatAt = (iso) =>
  new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(iso),
  )

// Static preview shown in the DragOverlay. Deliberately NOT StoryCard: that
// component registers its own useDraggable with the same id, and a second
// draggable for the same id would confuse dnd-kit.
function DragPreview({ story }) {
  return (
    <div className="w-72 rounded-xl border bg-card p-4 shadow-lg opacity-90">
      <h3 className="text-sm font-semibold text-foreground">{story.title}</h3>
    </div>
  )
}

export function BoardPage() {
  const { board, dispatch, total, points, stories, history, moveStory, clearHistory, generate } =
    useBoardState()

  const [query, setQuery] = useState('')
  const [activeStory, setActiveStory] = useState(null)
  const [activeDrag, setActiveDrag] = useState(null)

  const debouncedQuery = useDebounce(query, 300)
  const q = debouncedQuery.trim().toLowerCase()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
  )

  const matchesQuery = useCallback(
    (story) => {
      if (!q) return true
      return (
        (story.title || '').toLowerCase().includes(q) ||
        (story.description || '').toLowerCase().includes(q) ||
        (story.labels || []).some((label) => String(label).toLowerCase().includes(q)) ||
        (story.tags || []).some((tag) => String(tag).toLowerCase().includes(q))
      )
    },
    [q],
  )

  // A derived, filtered view. The stored board is never mutated.
  const visibleBoard = useMemo(
    () => ({
      todo: board.todo.filter(matchesQuery),
      doing: board.doing.filter(matchesQuery),
      done: board.done.filter(matchesQuery),
    }),
    [board, matchesQuery],
  )

  const matchCount = visibleBoard.todo.length + visibleBoard.doing.length + visibleBoard.done.length
  const isSearching = q.length > 0

  const handleDragStart = (event) => {
    setActiveDrag(event.active.data.current?.story ?? null)
  }

  // Same optimistic move flow as the arrow buttons — no second code path.
  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveDrag(null)
    if (!over) return
    if (active.id === over.id) return
    moveStory(active.id, over.id)
  }

  const handleClearBoard = () => {
    if (!window.confirm('Clear the entire board?')) return
    dispatch({ type: 'reset' })
    setActiveStory(null)
  }

  const openStory = (story) => setActiveStory({ story, from: columnOf(board, story.id) })

  // Re-derive the story's column each render so the dialog's move buttons and
  // "from" badge track the latest optimistic state.
  const dialogFrom = activeStory ? columnOf(board, activeStory.story.id) : null

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Backlog board</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {total} story{total === 1 ? '' : 's'} · {points} pts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link to="/">
              <Lightbulb /> New idea
            </Link>
          </Button>
          <Button variant="ghost" onClick={handleClearBoard} disabled={total === 0}>
            <Trash2 /> Clear board
          </Button>
        </div>
      </div>

      <div className="mt-4">
        <StreamBanner />
      </div>

      <Tabs defaultValue="board" className="mt-4">
        <TabsList>
          <TabsTrigger value="board">
            <LayoutGrid /> Board
          </TabsTrigger>
          <TabsTrigger value="list">
            <List /> List
          </TabsTrigger>
          <TabsTrigger value="history">
            <History /> History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="board" className="mt-4">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative w-full md:w-64">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search stories…"
                className="pl-8"
              />
            </div>
            {isSearching && matchCount > 0 && (
              <p className="text-xs text-muted-foreground">
                {matchCount} of {total} stories match
              </p>
            )}
          </div>

          {total === 0 && !isSearching ? (
            <EmptyState
              icon={<Lightbulb className="size-6" />}
              title="Your board is empty"
              description="Describe a feature on the landing page and watch it become a backlog."
              action={
                <Button size="sm" asChild>
                  <Link to="/">New idea</Link>
                </Button>
              }
            />
          ) : isSearching && matchCount === 0 ? (
            <EmptyState
              icon={<Search className="size-6" />}
              title="No stories match"
              description={`Nothing matches “${query.trim()}”. Try a different search.`}
              action={
                <Button size="sm" variant="outline" onClick={() => setQuery('')}>
                  <X /> Clear search
                </Button>
              }
            />
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCorners}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <Board board={visibleBoard} onOpenStory={openStory} onMove={moveStory}>
                {COLUMNS.map((column) => (
                  <ErrorBoundary key={column.id} name={column.title}>
                    <Board.Column id={column.id} />
                  </ErrorBoundary>
                ))}
              </Board>
              <DragOverlay>
                {activeDrag ? <DragPreview story={activeDrag} /> : null}
              </DragOverlay>
            </DndContext>
          )}
        </TabsContent>

        <TabsContent value="list" className="mt-4">
          {stories.length === 0 ? (
            <EmptyState
              icon={<List className="size-6" />}
              title="No stories yet"
              description="Generate some stories from the landing page and they will show up here."
            />
          ) : (
            <div className="space-y-2">
              {stories
                .filter(matchesQuery)
                .map((story) => (
                  <Card key={story.id} className="gap-0 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">{story.title}</h3>
                        {story.description && (
                          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                            {story.description}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <Badge variant="secondary">{columnTitle(columnOf(board, story.id))}</Badge>
                        {Number.isFinite(Number(story.points)) && (
                          <span className="text-xs tabular-nums text-muted-foreground">
                            {story.points} pts
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="mx-auto max-w-2xl space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Previously generated ideas</p>
              <Button
                variant="ghost"
                size="sm"
                disabled={history.length === 0}
                onClick={clearHistory}
              >
                <Trash2 /> Clear history
              </Button>
            </div>
            {history.length === 0 ? (
              <EmptyState
                icon={<History className="size-6" />}
                title="Nothing here yet"
                description="Generate a few stories and past ideas will show up here."
              />
            ) : (
              history.map((entry, index) => (
                <Card key={`${entry.at}-${index}`} className="gap-0 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{entry.idea}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{formatAt(entry.at)}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant="outline">{entry.count} stories</Badge>
                      <Button size="sm" variant="outline" onClick={() => generate(entry.idea)}>
                        Run again
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>

      <StoryDialog
        story={activeStory?.story ?? null}
        from={dialogFrom}
        open={activeStory !== null}
        onOpenChange={(open) => {
          if (!open) setActiveStory(null)
        }}
        onMove={moveStory}
        onDelete={(id) => {
          dispatch({ type: 'removeStory', id })
          setActiveStory(null)
        }}
      />
    </div>
  )
}

export default BoardPage

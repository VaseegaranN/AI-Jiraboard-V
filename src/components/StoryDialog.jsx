import { Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.jsx'
import { Button } from '@/components/ui/button.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { COLUMNS } from '@/features/board/boardReducer.js'

// Detail view for a story: full description, labels, estimate and the
// state-changing actions (move to another column, delete). Presentational —
// the page wires it to the same optimistic move used everywhere else.
export function StoryDialog({ story, from, open, onOpenChange, onMove, onDelete }) {
  if (!story) return null

  const { title, description, type, tags = [], points } = story
  const numericPoints = Number(points)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="pr-6">{title}</DialogTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{COLUMNS.find((column) => column.id === from)?.title}</Badge>
            {type && <Badge variant="secondary">{type}</Badge>}
            {Number.isFinite(numericPoints) && (
              <Badge variant="secondary">{numericPoints} pts</Badge>
            )}
            {tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        </DialogHeader>

        <DialogDescription className="text-sm leading-relaxed">
          {description || 'No description provided for this story.'}
        </DialogDescription>

        <div className="flex flex-wrap gap-2 pt-1">
          {COLUMNS.filter((column) => column.id !== from).map((column) => (
            <Button
              key={column.id}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onMove(story.id, column.id)}
            >
              Move to {column.title}
            </Button>
          ))}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onDelete(story.id)}
          >
            <Trash2 /> Delete story
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default StoryDialog

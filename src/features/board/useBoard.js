import { useCallback, useEffect, useReducer } from 'react'
import { toast } from 'sonner'
import { boardReducer, columnOf, initialBoard, STORAGE_KEY } from './boardReducer'
import { saveMove } from '@/api/board.js'

const isShapeValid = (value) =>
  value !== null &&
  typeof value === 'object' &&
  Array.isArray(value.todo) &&
  Array.isArray(value.doing) &&
  Array.isArray(value.done) &&
  ['todo', 'doing', 'done'].every((column) =>
    value[column].every(
      (story) => story !== null && typeof story === 'object' && typeof story.id === 'string',
    ),
  )

const loadInitialBoard = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === null) {
      return initialBoard
    }
    const parsed = JSON.parse(stored)
    return isShapeValid(parsed) ? parsed : initialBoard
  } catch {
    return initialBoard
  }
}

export const useBoard = () => {
  const [board, dispatch] = useReducer(boardReducer, null, loadInitialBoard)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(board))
  }, [board])

  const counts = {
    todo: board.todo.length,
    doing: board.doing.length,
    done: board.done.length,
  }

  const total = counts.todo + counts.doing + counts.done

  const points = [board.todo, board.doing, board.done]
    .flat()
    .reduce((sum, story) => sum + Number(story.points || 0), 0)

  // Optimistic move, one code path for both the arrow buttons and drag & drop:
  // 1) apply the move to the UI immediately, 2) persist it in the background,
  // 3) on failure apply the inverse move and tell the user it was reverted.
  const moveStory = useCallback(
    (id, to) => {
      const from = columnOf(board, id)
      if (!from || from === to) return
      dispatch({ type: 'move', id, from, to })
      saveMove(id, to, from).catch(() => {
        dispatch({ type: 'move', id, to, from })
        toast.error('That move was not saved — it has been reverted.')
      })
    },
    [board, dispatch],
  )

  return { board, dispatch, counts, total, points, moveStory }
}

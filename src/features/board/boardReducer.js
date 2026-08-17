// Shared with useBoard (persistence) and api/board.js (snapshot for the move
// endpoint). Living in the pure reducer module keeps both importers free of
// hook-or-api cycles.
export const STORAGE_KEY = 'jira.board.v1'

export const COLUMNS = [
  { id: 'todo', title: 'Todo', accent: '#3b82f6' },
  { id: 'doing', title: 'Doing', accent: '#f59e0b' },
  { id: 'done', title: 'Done', accent: '#22c55e' },
]

export const initialBoard = {
  todo: [],
  doing: [],
  done: [],
}

export const columnOf = (board, id) =>
  COLUMNS.find((column) => board[column.id].some((story) => story.id === id))?.id

export const moveCard = (board, { id, from, to }) => {
  const card = board[from].find((story) => story.id === id)
  if (!card) {
    throw new Error(`move: no story "${id}" in "${from}"`)
  }
  return {
    ...board,
    [from]: board[from].filter((story) => story.id !== id),
    [to]: [...board[to], card],
  }
}

export const boardReducer = (board = initialBoard, action) => {
  switch (action.type) {
    case 'addStory':
      return {
        ...board,
        todo: [
          ...board.todo,
          {
            id: action.id,
            title: action.title,
            description: action.description,
            points: action.points,
            type: action.type,
            tags: action.tags,
          },
        ],
      }
    case 'move':
      return moveCard(board, action)
    case 'removeStory': {
      const column = columnOf(board, action.id)
      if (!column) {
        throw new Error(`removeStory: no story "${action.id}" on the board`)
      }
      return {
        ...board,
        [column]: board[column].filter((story) => story.id !== action.id),
      }
    }
    case 'reset':
      return { ...initialBoard, todo: [], doing: [], done: [] }
    default:
      throw new Error(`Unknown action type: "${action.type}"`)
  }
}